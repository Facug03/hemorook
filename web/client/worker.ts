// Runs the engine off the main thread. Each request names the whole game, so nothing can drift.
import { Engine, START, type State, type Thought } from "./engine";

export type Request = { id: number; moves: string[] } & (
  | { op: "state" | "reset" }
  | { op: "go"; depth: number; nodes: number }
);
export type Reply = { id: number; state: State; thought: Thought | null } | { id: number; error: string };

const reply = (r: Reply) => postMessage(r);
const engine = fetch("hemorook.wasm").then((r) => {
  if (!r.ok) throw new Error(`the engine file answered ${r.status}`);
  return Engine.load(r);
});

self.onmessage = async ({ data }: MessageEvent<Request>) => {
  try {
    const e = await engine;
    if (data.op === "reset") e.reset();
    e.position(START, data.moves);
    const thought = data.op === "go" ? e.search(data.depth, data.nodes) : null;
    reply({ id: data.id, state: e.state(), thought });
  } catch (err) {
    reply({ id: data.id, error: err instanceof Error ? err.message : String(err) });
  }
};
