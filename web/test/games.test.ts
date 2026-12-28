// Every game on the strength page is replayed by the real engine: each move must be legal, written the
// same way, and lead to the position that the replay board shows.
import { expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { after, type Position, pieces } from "../client/board";
import { Engine, START } from "../client/engine";

const at = (p: string) => new URL(p, import.meta.url).pathname;
const engine = await Engine.load(await Bun.file(at("../build/site/hemorook.wasm")).arrayBuffer());
const rows = readFileSync(at("../../provenance/results.jsonl"), "utf8").trim().split("\n");
const known = new Map(rows.map((r) => [JSON.parse(r).sha256 as string, JSON.parse(r)]));

for (const file of readdirSync(at("../../provenance/games"))) {
  const release = JSON.parse(readFileSync(at(`../../provenance/games/${file}`), "utf8"));
  test(`${file} belongs to a recorded result`, () => {
    const row = known.get(file.replace(".json", ""));
    expect(row?.engine).toBe(release.engine);
    const played = Object.values(row.games as Record<string, { w: number; d: number; l: number }>);
    expect(played.reduce((n, g) => n + g.w + g.d + g.l, 0)).toBe(release.total);
  });
  for (const g of release.picks)
    test(`${release.engine}: ${g.id}`, () => {
      const moves: string[] = g.uci.split(" ");
      expect(g.ev.length).toBe(moves.length - g.book);
      expect(g.san.split(" ").length).toBe(moves.length);
      let p: Position = pieces(START);
      moves.forEach((m, i) => {
        p = after(p, m);
        engine.position(START, moves.slice(0, i + 1));
        const s = engine.state();
        expect(p).toEqual(pieces(s.fen));
        if (i === moves.length - 1) {
          expect(s.sans.map((x) => x.replace(/[+#]/, "")).join(" ")).toBe(g.san.replace(/[+#]/g, ""));
          expect(s.status === "checkmate").toBe(g.end === "mate");
        }
      });
    });
}
