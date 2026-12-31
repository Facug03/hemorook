// Runs the engine off the main thread. Each request names the whole game, so nothing can drift.
import { type AnalysisInfo, type AnalysisOptions, Engine, START, type State, type Thought } from "./engine";

export type AnalysisRequestOptions = Pick<AnalysisOptions, "depth" | "nodes" | "timeMs" | "multipv" | "searchMoves">;

export type Request =
  | { id: number; moves: string[]; op: "state" | "reset" }
  | { id: number; moves: string[]; op: "go"; depth: number; nodes: number }
  | { id: number; moves: string[]; op: "analyze"; options: AnalysisRequestOptions }
  | { id: number; op: "stop"; target: number };

export type Reply = { id: number; state: State; thought: Thought | null } | { id: number; error: string };
export type AnalysisReply = { id: number; analysis: AnalysisInfo } | { id: number; error: string };

const reply = (r: Reply | AnalysisReply) => postMessage(r);
const active = new Map<number, AbortController>();
const engine = fetch("novelty.wasm").then((r) => {
  if (!r.ok) throw new Error(`the engine file answered ${r.status}`);
  return Engine.load(r);
});

self.onmessage = async ({ data }: MessageEvent<Request>) => {
  if (data.op === "stop") {
    active.get(data.target)?.abort();
    return;
  }
  try {
    const e = await engine;
    if (data.op === "reset") e.reset();
    e.position(START, data.moves);
    if (data.op === "analyze") {
      const ctl = new AbortController();
      active.set(data.id, ctl);
      try {
        await e.analyze({
          ...data.options,
          signal: ctl.signal,
          onInfo: (analysis) => reply({ id: data.id, analysis }),
        });
      } finally {
        active.delete(data.id);
      }
      return;
    }
    const thought = data.op === "go" ? e.search(data.depth, data.nodes) : null;
    reply({ id: data.id, state: e.state(), thought });
  } catch (err) {
    active.delete(data.id);
    const error = err instanceof Error ? err.message : String(err);
    reply({ id: data.id, error });
  }
};
