// Checks the wasm build against a native binary (NATIVE=path, default ../build/hemorook), then plays
// whole games. Every position goes to build/games.jsonl for check_games.py to replay.
import { expect, test } from "bun:test";
import { Engine, START } from "../client/engine";

const at = (p: string) => new URL(p, import.meta.url).pathname;
const native = process.env.NATIVE ?? at("../../build/hemorook");
const engine = await Engine.load(await Bun.file(at("../build/site/novelty.wasm")).arrayBuffer());

const PERFT: [string, number][] = [
  [START, 5],
  ["r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1", 4],
  ["8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1", 5],
  ["r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1", 4],
  ["rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8", 4],
];

function uci(text: string): string {
  const r = Bun.spawnSync([native], { stdin: Buffer.from(text), timeout: 60000 });
  if (!r.success) throw new Error(`${native} failed`);
  return r.stdout.toString();
}

test.each(PERFT)(
  "perft matches the native engine: %s",
  (fen, depth) => {
    const theirs = uci(`position fen ${fen}\nperft ${depth}\nquit\n`).match(/^(\d+) nodes/m)?.[1];
    engine.position(fen, []);
    expect(engine.perft(depth)).toBe(Number(theirs));
  },
  60000,
);

// Same tree and same score at a fixed depth: the network and its SIMD agree too.
// Needs a native binary built from the same sources and network.
test.each(PERFT)("depth 8 matches the native engine: %s", (fen) => {
  const out = uci(
    `setoption name Hash value 16\nsetoption name Threads value 1\nucinewgame\nposition fen ${fen}\ngo depth 8\n`,
  );
  const last = [...out.matchAll(/^info depth 8 .*score (\w+) (-?\d+) nodes (\d+)/gm)].at(-1);
  engine.reset();
  engine.position(fen, []);
  const { best, mate, value, nodes } = engine.search(8, 0);
  expect({ best, kind: mate ? "mate" : "cp", value, nodes }).toEqual({
    best: out.match(/bestmove (\S+)/)?.[1] ?? "",
    kind: last?.[1] as "mate" | "cp",
    value: Number(last?.[2]),
    nodes: Number(last?.[3]),
  });
});

// The fixed bench positions must visit the same nodes in wasm and native, and match the fingerprint.
test(
  "bench nodes match the native engine",
  async () => {
    const source = await Bun.file(at("../../src/uci.blood")).text();
    const block = source.match(/priv const BENCH: \[str; 12\] = \[([\s\S]*?)\r?\n\]/)?.[1] ?? "";
    const fens = [...block.matchAll(/"([^"]+)"/g)].map((m) => m[1] as string);
    expect(fens).toHaveLength(12);
    const nativeNodes = Number(uci("bench\n").match(/^(\d+) nodes/m)?.[1]);
    const expected = Number((await Bun.file(at("../../scripts/bench.expected")).text()).trim());
    expect(nativeNodes).toBe(expected);
    let nodes = 0;
    for (const fen of fens) {
      engine.reset();
      engine.position(fen, []);
      nodes += engine.search(12, 0).nodes;
    }
    expect(nodes).toBe(nativeNodes);
  },
  120000,
);

test.each([
  ["7k/5Q2/6K1/8/8/8/8/8 b - - 0 1", "stalemate"],
  ["6rk/5Npp/8/8/8/8/8/6K1 b - - 0 1", "checkmate"],
  ["8/8/4k3/8/8/3BK3/8/8 w - - 0 1", "material"],
  ["8/8/4k3/8/8/3RK3/8/8 w - - 100 90", "fifty"],
] as const)("%s is %s", (fen, status) => {
  engine.position(fen, []);
  expect(engine.state().status).toBe(status);
});

test("the third repetition ends the game", () => {
  const dance = ["g1f3", "g8f6", "f3g1", "f6g8"];
  engine.position(START, dance);
  expect(engine.state().status).toBe("play");
  engine.position(START, [...dance, ...dance]);
  expect(engine.state().status).toBe("repetition");
});

test("bad input is refused", () => {
  expect(() => engine.position("x", [])).toThrow("bad FEN");
  expect(() => engine.position(START, ["e2e5"])).toThrow("illegal move");
});

test("whole games: against random moves with each colour, then against itself", async () => {
  let seed = 20261227;
  const random = (n: number) => {
    seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff;
    return (seed >> 8) % n;
  };
  const log: string[] = [];
  for (const side of [0, 1, 2]) {
    engine.reset();
    const moves: string[] = [];
    let s = engine.state();
    while (moves.length < 600) {
      engine.position(START, moves);
      s = engine.state();
      log.push(JSON.stringify({ moves, ...s }));
      if (s.status !== "play") break;
      const legal = Object.keys(s.legal);
      const ours = side === 2 || moves.length % 2 === side;
      const m = ours ? engine.search(0, 5000).best : (legal[random(legal.length)] ?? "");
      expect(legal).toContain(m);
      moves.push(m);
    }
    expect(s.status).not.toBe("play");
    // The engine must have delivered the mate against the random player.
    if (side < 2) expect([s.status, (moves.length - 1) % 2]).toEqual(["checkmate", side]);
  }
  await Bun.write(at("../build/games.jsonl"), `${log.join("\n")}\n`);
}, 120000);
