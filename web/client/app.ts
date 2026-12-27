import { START, type State, type Status, type Thought } from "./engine";
import type { Reply, Request } from "./worker";

type Side = "w" | "b";
type Kind = "p" | "n" | "b" | "r" | "q" | "k";
interface Man {
  side: Side;
  kind: Kind;
}
type View = Omit<State, "status"> & { status: Status | "loading" };

/** The element with this id. The page and this script ship together, so a missing one is a bug. */
function $<T extends HTMLElement>(id: string, type: new () => T): T {
  const e = document.getElementById(id);
  if (!(e instanceof type)) throw new Error(`#${id} is missing`);
  return e;
}
const board = $("board", HTMLDivElement);
const promo = $("promo", HTMLDivElement);
const levelBox = $("level", HTMLSelectElement);
const statusLine = $("status", HTMLParagraphElement);
const undo = $("undo", HTMLButtonElement);
const fresh = $("new", HTMLButtonElement);
const NAMES: Record<Kind, string> = { p: "pawn", n: "knight", b: "bishop", r: "rook", q: "queen", k: "king" };
const SIDE: Record<Side, string> = { w: "White", b: "Red" };
const DRAWN: Partial<Record<View["status"], string>> = {
  stalemate: "Draw by stalemate.",
  material: "Draw. Neither side has enough pieces to mate.",
  fifty: "Draw. Fifty moves without a capture or a pawn move.",
  repetition: "Draw. The position came up three times.",
};

const FRESH: View = { fen: START, status: "loading", legal: {}, sans: [], check: false };
let moves: string[] = [];
let human: Side = "w";
let flipped = false;
let state = FRESH;
let picked: string | null = null;
let cursor = "e2";
let thinking = false;
let broken = false;
// Bumped whenever the game changes under a pending answer, so late answers are dropped.
let epoch = 0;

// Engine requests

type Answer = Exclude<Reply, { error: string }>;
interface Waiter {
  resolve(a: Answer): void;
  reject(e: Error): void;
}
let worker: Worker | undefined;
let nextId = 0;
const waiting = new Map<number, Waiter>();

function start(): Worker {
  const w = new Worker("worker.js", { type: "module" });
  w.onmessage = ({ data }: MessageEvent<Reply>) => {
    const waiter = waiting.get(data.id);
    waiting.delete(data.id);
    if ("error" in data) waiter?.reject(new Error(data.error));
    else waiter?.resolve(data);
  };
  w.onerror = (e) => {
    e.preventDefault();
    for (const waiter of waiting.values()) waiter.reject(new Error("it could not be loaded"));
    waiting.clear();
  };
  return w;
}

type Order = { op: "state" | "reset" } | { op: "go"; depth: number; nodes: number };
const ask = (order: Order) =>
  new Promise<Answer>((resolve, reject) => {
    const id = ++nextId;
    waiting.set(id, { resolve, reject });
    worker?.postMessage({ id, moves, ...order } satisfies Request);
  });

// Game

const turn = (): Side => (moves.length % 2 ? "b" : "w");
const myTurn = () => state.status === "play" && !thinking && !broken && turn() === human;

async function sync(op: "state" | "reset" = "state") {
  const mine = ++epoch;
  drop();
  thinking = false;
  state = { ...state, legal: {} };
  try {
    const seen = await ask({ op });
    if (mine !== epoch) return;
    state = seen.state;
    if (state.status !== "play" || turn() === human) return render();
    thinking = true;
    render();
    const [depth, nodes] = levelBox.value.split(",").map(Number) as [number, number];
    const [reply] = await Promise.all([ask({ op: "go", depth, nodes }), new Promise((r) => setTimeout(r, 300))]);
    if (mine !== epoch) return;
    if (!reply.thought) throw new Error("no move came back");
    showThought(reply.thought);
    moves = [...moves, reply.thought.best];
    const after = await ask({ op: "state" });
    if (mine !== epoch) return;
    state = after.state;
    thinking = false;
    render();
  } catch (err) {
    if (mine !== epoch) return;
    broken = true;
    thinking = false;
    render();
    statusLine.textContent = `The engine stopped: ${err instanceof Error ? err.message : err}. Start a new game to reload it.`;
  }
}

function play(uci: string) {
  moves = [...moves, uci];
  sync();
}

const chosen = (): Side => ($("red", HTMLInputElement).checked ? "b" : "w");

function newGame() {
  if (broken || !worker) {
    worker?.terminate();
    waiting.clear();
    broken = false;
    worker = start();
  }
  human = chosen();
  flipped = human === "b";
  cursor = human === "w" ? "e2" : "e7";
  moves = [];
  state = FRESH;
  showThought(null);
  render();
  statusLine.textContent = "Setting up the board.";
  sync("reset");
}

function takeBack() {
  if (!canTakeBack()) return;
  do moves = moves.slice(0, -1);
  while (turn() !== human);
  showThought(null);
  sync();
}
const canTakeBack = () => !broken && moves.length > (human === "w" ? 0 : 1);

// Board

const squares: HTMLButtonElement[] = [];
for (let r = 0; r < 8; r++) {
  const row = board.appendChild(document.createElement("div"));
  row.setAttribute("role", "row");
  for (let c = 0; c < 8; c++) {
    const b = row.appendChild(document.createElement("button"));
    b.type = "button";
    b.setAttribute("role", "gridcell");
    squares.push(b);
  }
}
/** Name of the square at a screen index, and back. The mapping is its own inverse under a flip. */
const nameAt = (i: number) => {
  const j = flipped ? 63 - i : i;
  return `${"abcdefgh".charAt(j % 8)}${8 - (j >> 3)}`;
};
const indexOf = (sq: string) => {
  const j = (8 - Number(sq.charAt(1))) * 8 + "abcdefgh".indexOf(sq.charAt(0));
  return flipped ? 63 - j : j;
};
const button = (sq: string) => squares[indexOf(sq)] as HTMLButtonElement;
/** The square under an event target or a point, if any. */
const squareOf = (t: EventTarget | null) => (t instanceof Element ? t.closest<HTMLButtonElement>(".sq") : null);

function pieces(): Record<string, Man> {
  const out: Record<string, Man> = {};
  const rows = state.fen.split(" ")[0]?.split("/") ?? [];
  rows.forEach((row, r) => {
    let f = 0;
    for (const ch of row) {
      if (ch >= "1" && ch <= "8") {
        f += Number(ch);
        continue;
      }
      out[`${"abcdefgh".charAt(f++)}${8 - r}`] = { side: ch < "a" ? "w" : "b", kind: ch.toLowerCase() as Kind };
    }
  });
  return out;
}

function icon(p: Man): SVGSVGElement {
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("class", p.side);
  svg.setAttribute("aria-hidden", "true");
  svg.appendChild(document.createElementNS(NS, "use")).setAttribute("href", `#${p.kind}`);
  return svg;
}

const targets = (from: string) =>
  new Set(
    Object.keys(state.legal)
      .filter((m) => m.startsWith(from))
      .map((m) => m.slice(2, 4)),
  );

function render() {
  const men = pieces(),
    last = moves.at(-1),
    mine = myTurn();
  const to = picked ? targets(picked) : new Set<string>();
  squares.forEach((b, i) => {
    const sq = nameAt(i);
    const p = men[sq];
    const own = mine && p?.side === human;
    const inCheck = state.check && p?.kind === "k" && p.side === turn();
    b.className = "sq";
    b.classList.toggle("light", ((i >> 3) + i) % 2 === 0);
    b.classList.toggle("own", own);
    b.classList.toggle("last", !!last && (last.startsWith(sq) || last.slice(2, 4) === sq));
    b.classList.toggle("sel", picked === sq);
    b.classList.toggle("to", to.has(sq));
    b.classList.toggle("full", to.has(sq) && !!p);
    b.classList.toggle("check", inCheck);
    b.dataset.sq = sq;
    b.tabIndex = sq === cursor ? 0 : -1;
    b.setAttribute("aria-selected", String(picked === sq));
    b.setAttribute(
      "aria-label",
      `${sq}, ${p ? `${SIDE[p.side]} ${NAMES[p.kind]}` : "empty"}${inCheck ? ", in check" : ""}${to.has(sq) ? ", can move here" : ""}`,
    );
    b.replaceChildren();
    if (p) b.append(icon(p));
    if (i >= 56) label(b, "f", sq.charAt(0));
    if (i % 8 === 0) label(b, "r", sq.charAt(1));
  });
  const next = chosen();
  statusLine.textContent = say() + (next === human ? "" : ` You play ${SIDE[next]} from the next game.`);
  undo.disabled = !canTakeBack();
  fresh.classList.toggle("next", broken || (state.status !== "play" && state.status !== "loading"));
  showMoves();
}

function label(b: HTMLElement, cls: string, text: string) {
  const e = b.appendChild(document.createElement("b"));
  e.className = cls;
  e.setAttribute("aria-hidden", "true");
  e.textContent = text;
}

function say(): string {
  if (state.status === "loading") return "Loading the engine.";
  if (state.status === "checkmate") return turn() === human ? "Checkmate. Hemorook wins." : "Checkmate. You win.";
  const drawn = DRAWN[state.status];
  if (drawn) return drawn;
  const said = turn() === human && state.sans.length ? `Hemorook played ${state.sans.at(-1)}. ` : "";
  if (thinking || turn() !== human) return "Hemorook is thinking.";
  return state.check ? `${said}You are in check.` : `${said}Your move.`;
}

function showMoves() {
  const list = $("moves", HTMLOListElement);
  list.replaceChildren();
  for (let i = 0; i < state.sans.length; i += 2) {
    const li = list.appendChild(document.createElement("li"));
    for (const t of [`${i / 2 + 1}.`, state.sans[i] ?? "", state.sans[i + 1] ?? ""])
      li.appendChild(document.createElement("span")).textContent = t;
  }
  list.scrollTop = list.scrollHeight;
}

/** Shows what the engine thought before its last move. Scores arrive from its own side. */
function showThought(t: Thought | null) {
  const score = $("score", HTMLParagraphElement);
  const work = $("work", HTMLParagraphElement);
  const line = $("line", HTMLParagraphElement);
  const bar = $("bar", HTMLElement);
  if (!t) {
    $("mind", HTMLDivElement).hidden = !moves.length;
    score.textContent = "No evaluation yet.";
    work.textContent = "";
    line.textContent = "";
    bar.style.transform = "";
    return;
  }
  $("mind", HTMLDivElement).hidden = false;
  const v = human === "w" ? -t.value : t.value;
  const ahead = v > 0 ? "White" : "Red";
  if (t.mate) score.textContent = `${ahead} mates in ${Math.abs(v)}`;
  else if (Math.abs(v) < 10) score.textContent = "Even";
  else score.textContent = `${ahead} is ahead by ${(Math.abs(v) / 100).toFixed(2)} pawns`;
  work.textContent = `Depth ${t.depth}, ${t.nodes.toLocaleString("en")} positions`;
  const share = t.mate ? Number(v > 0) : 1 / (1 + Math.exp(-v / 250));
  bar.style.transform = `scaleX(${share})`;
  const expected = t.line.length ? t.line : [state.legal[t.best] ?? t.best];
  line.textContent = `Expected play: ${expected.slice(0, 10).join(" ")}`;
}

// Input

function drop() {
  picked = null;
  promo.hidden = true;
}

function choose(sq: string) {
  if (!promo.hidden) return cancel();
  if (!myTurn()) return;
  if (picked && targets(picked).has(sq)) {
    if (state.legal[picked + sq]) return play(picked + sq);
    return offer(picked + sq);
  }
  picked = picked !== sq && pieces()[sq]?.side === human ? sq : null;
  render();
}

function offer(uci: string) {
  promo.replaceChildren();
  for (const kind of ["q", "r", "b", "n"] as const) {
    const b = promo.appendChild(document.createElement("button"));
    b.type = "button";
    b.setAttribute("aria-label", NAMES[kind]);
    b.append(icon({ side: human, kind }));
    b.onclick = () => {
      play(uci + kind);
      focusSquare(uci.slice(2));
    };
  }
  promo.hidden = false;
  promo.querySelector("button")?.focus();
}

function cancel() {
  drop();
  render();
  focusSquare(cursor);
}

function focusSquare(sq: string) {
  button(cursor).tabIndex = -1;
  cursor = sq;
  button(sq).tabIndex = 0;
  button(sq).focus();
}

let press: { sq: string; x: number; y: number; id: number } | null = null;
let dragged = false;
board.addEventListener("click", (e) => {
  const sq = squareOf(e.target)?.dataset.sq;
  if (!sq || dragged) return;
  focusSquare(sq);
  choose(sq);
});
const STEPS: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -8, ArrowDown: 8 };
board.addEventListener("keydown", (e) => {
  const step = STEPS[e.key];
  if (!step) return;
  e.preventDefault();
  const i = indexOf(cursor),
    j = i + step;
  if (j < 0 || j > 63 || (Math.abs(step) === 1 && i >> 3 !== j >> 3)) return;
  focusSquare(nameAt(j));
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && (picked || !promo.hidden)) cancel();
});

board.addEventListener("pointerdown", (e) => {
  dragged = false;
  const b = squareOf(e.target);
  if (e.button || !b?.dataset.sq || !b.classList.contains("own") || !promo.hidden) return;
  press = { sq: b.dataset.sq, x: e.clientX, y: e.clientY, id: e.pointerId };
});
document.addEventListener("pointermove", (e) => {
  if (!press || e.pointerId !== press.id) return;
  const dx = e.clientX - press.x,
    dy = e.clientY - press.y;
  if (!dragged) {
    if (Math.hypot(dx, dy) < 5) return;
    dragged = true;
    picked = press.sq;
    render();
  }
  const b = button(press.sq);
  b.classList.add("drag");
  const art = b.querySelector("svg");
  if (art) art.style.transform = `translate(${dx}px, ${dy}px)`;
});
document.addEventListener("pointerup", (e) => {
  if (!press || e.pointerId !== press.id) return;
  press = null;
  if (!dragged) return;
  // The click that follows a drag on the same square must not undo the selection.
  setTimeout(() => {
    dragged = false;
  });
  const sq = squareOf(document.elementFromPoint(e.clientX, e.clientY))?.dataset.sq;
  render();
  if (sq && sq !== picked && picked && targets(picked).has(sq)) {
    cursor = sq;
    choose(sq);
  }
});
document.addEventListener("pointercancel", () => {
  press = null;
  dragged = false;
  render();
});

fresh.onclick = newGame;
undo.onclick = takeBack;
$("flip", HTMLButtonElement).onclick = () => {
  flipped = !flipped;
  render();
};
// Changing sides must not throw away a game in progress: it waits for the next one.
for (const id of ["white", "red"]) $(id, HTMLInputElement).onchange = () => (canTakeBack() ? render() : newGame());

newGame();
