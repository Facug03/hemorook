// Typed wrapper over the wasm exports of wasm/web.blood: strings in, strings out.
interface Exports {
  memory: WebAssembly.Memory;
  __wasm_call_ctors?: () => void;
  blood_alloc(size: number, align: number): number;
  blood_free(at: number, size: number): void;
  nv_new(mb: number): bigint;
  nv_reset(h: bigint): void;
  nv_position(h: bigint, at: number, size: number): number;
  nv_state(h: bigint, out: number, size: number): number;
  nv_search(h: bigint, depth: number, nodes: number, out: number, size: number): number;
  nv_perft(h: bigint, depth: number): bigint;
}

export type Status = "play" | "checkmate" | "stalemate" | "material" | "fifty" | "repetition";

export interface State {
  fen: string;
  status: Status;
  check: boolean;
  /** Legal moves: UCI to standard notation. */
  legal: Record<string, string>;
  /** Moves played, in standard notation. */
  sans: string[];
}

export interface Thought {
  best: string;
  mate: boolean;
  /** Centipawns, or moves to mate, for the side that searched. */
  value: number;
  depth: number;
  nodes: number;
  line: string[];
}

export const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
const OUT = 65536;
const words = (s: string | undefined) => (s ? s.split(" ") : []);

export class Engine {
  readonly #x: Exports;
  readonly #h: bigint;
  readonly #out: number;

  private constructor(x: Exports, mb: number) {
    this.#x = x;
    x.__wasm_call_ctors?.();
    this.#h = x.nv_new(mb);
    if (this.#h === 0n) throw new Error("the network did not load");
    this.#out = this.#alloc(OUT);
  }

  static async load(source: Response | BufferSource, mb = 16): Promise<Engine> {
    const mod =
      source instanceof Response ? await WebAssembly.compileStreaming(source) : await WebAssembly.compile(source);
    const { exports } = await WebAssembly.instantiate(mod, {});
    return new Engine(exports as unknown as Exports, mb);
  }

  #alloc(size: number): number {
    const at = this.#x.blood_alloc(size, 16) >>> 0;
    if (!at) throw new Error("out of memory");
    return at;
  }

  #lines(size: number): string[] {
    return new TextDecoder().decode(new Uint8Array(this.#x.memory.buffer, this.#out, size >>> 0)).split("\n");
  }

  position(fen: string, moves: readonly string[]): void {
    const bytes = new TextEncoder().encode(`${fen}|${moves.join(" ")}`);
    const at = this.#alloc(bytes.length);
    new Uint8Array(this.#x.memory.buffer, at, bytes.length).set(bytes);
    const err = this.#x.nv_position(this.#h, at, bytes.length);
    this.#x.blood_free(at, bytes.length);
    if (err) throw new Error(err === 1 ? "bad FEN" : "illegal move");
  }

  state(): State {
    const [fen = "", status, check, legal, sans] = this.#lines(this.#x.nv_state(this.#h, this.#out, OUT));
    return {
      fen,
      status: status as Status,
      check: check === "1",
      legal: Object.fromEntries(words(legal).map((pair) => pair.split(":") as [string, string])),
      sans: words(sans),
    };
  }

  /** Searches to a depth or a node budget; 0 means no limit, so give at least one. */
  search(depth: number, nodes: number): Thought {
    const size = this.#x.nv_search(this.#h, depth, nodes, this.#out, OUT);
    const [best = "", score, work, line] = this.#lines(size);
    const [kind, value] = words(score);
    const [reached, visited] = words(work);
    return {
      best,
      mate: kind === "mate",
      value: Number(value),
      depth: Number(reached),
      nodes: Number(visited),
      line: words(line),
    };
  }

  reset(): void {
    this.#x.nv_reset(this.#h);
  }

  perft(depth: number): number {
    return Number(this.#x.nv_perft(this.#h, depth));
  }
}
