import { $, after, icon, label, light, nameOf, type Position, pieces, SIDE, type Side } from "./board";
import { START } from "./engine";

/** One replayable game, as written by scripts/games.py. Scores are from Hemorook's side. */
interface Game {
  id: string;
  title: string;
  text: string;
  opponent: string;
  white: boolean;
  result: "won" | "lost" | "draw";
  end: "mate" | "stopped" | "stalemate" | "draw";
  opening: string;
  /** Moves that came from the opening book. The lists below start after them. */
  book: number;
  uci: string;
  san: string;
  ev: (number | null)[];
  depth: number[];
  ms: number[];
}
interface Release {
  picks: Game[];
}

const MATE = 100000;
const version = $("version", HTMLSelectElement);
const board = $("board", HTMLDivElement);
const list = $("picks", HTMLFieldSetElement);
const seek = $("seek", HTMLInputElement);
const said = $("said", HTMLParagraphElement);
const play = $("play", HTMLButtonElement);
const steps = $("moves", HTMLOListElement);
const releases = new Map<string, Promise<Release>>();

let release: Release | undefined;
let game: Game | undefined;
let sans: string[] = [];
let uci: string[] = [];
let positions: Position[] = [];
let at = 0;
let flipped = false;
let timer = 0;

// Replaying

const squares: HTMLDivElement[] = [];
for (let r = 0; r < 8; r++) {
  const row = board.appendChild(document.createElement("div"));
  for (let c = 0; c < 8; c++) squares.push(row.appendChild(document.createElement("div")));
}

const moverOf = (ply: number): Side => (ply % 2 ? "w" : "b");
const mine = (ply: number, g: Game) => (moverOf(ply) === "w") === g.white;
const numbered = (ply: number) => `${Math.ceil(ply / 2)}${ply % 2 ? "." : "..."} ${sans[ply - 1]}`;

function pawns(v: number | null | undefined): string {
  if (v === null || v === undefined) return "no score yet";
  if (Math.abs(v) > MATE / 2) return `${v > 0 ? "wins" : "loses"} by mate in ${MATE - Math.abs(v)}`;
  return `${v > 0 ? "+" : v < 0 ? "−" : ""}${(Math.abs(v) / 100).toFixed(2)}`;
}

/** The last score that one of the engines gave, up to this move. */
function lastScore(g: Game, ours: boolean) {
  for (let ply = at; ply > g.book; ply--) if (mine(ply, g) === ours) return g.ev[ply - g.book - 1];
  return undefined;
}

function ending(g: Game): string {
  const who = g.result === "draw" ? "Drawn." : g.result === "won" ? "Hemorook wins." : "Stockfish wins.";
  return g.end === "mate"
    ? `Checkmate. ${who}`
    : g.end === "stopped"
      ? `${who} Stopped here: both engines agreed.`
      : who;
}

function render(speak = true) {
  if (!game) return;
  const g = game;
  const men = positions[at] ?? {};
  const last = at ? uci[at - 1] : undefined;
  squares.forEach((s, i) => {
    const sq = nameOf(i, flipped);
    s.className = "sq";
    s.classList.toggle("light", light(i));
    s.classList.toggle("last", !!last && (last.startsWith(sq) || last.slice(2, 4) === sq));
    s.replaceChildren();
    const p = men[sq];
    if (p) s.append(icon(p));
    label(s, i, sq);
  });
  board.setAttribute("aria-label", at ? `Board after ${numbered(at)}` : "Board before the first move");

  const k = at - g.book - 1;
  let line = `Opening: ${g.opening}.`;
  if (at > g.book) line = `${numbered(at)} by ${mine(at, g) ? "Hemorook" : "Stockfish"}.`;
  if (at === uci.length) line = `${numbered(at)}. ${ending(g)}`;
  said.setAttribute("aria-live", speak ? "polite" : "off");
  said.textContent = line;
  $("work", HTMLParagraphElement).textContent =
    k < 0 ? "Both engines start from here." : `Depth ${g.depth[k]}, ${((g.ms[k] ?? 0) / 1000).toFixed(2)} seconds.`;
  $("ours", HTMLElement).textContent = pawns(lastScore(g, true));
  $("theirs", HTMLElement).textContent = pawns(lastScore(g, false));

  seek.value = String(at);
  seek.setAttribute("aria-valuetext", at ? numbered(at) : "Start");
  $("now", SVGLineElement).setAttribute("x1", String(at));
  $("now", SVGLineElement).setAttribute("x2", String(at));
  $("first", HTMLButtonElement).disabled = $("back", HTMLButtonElement).disabled = at === 0;
  $("next", HTMLButtonElement).disabled = $("last", HTMLButtonElement).disabled = at === uci.length;
  play.textContent = timer ? "Pause" : "Play";
  steps.querySelector("[aria-current]")?.removeAttribute("aria-current");
  const here = steps.querySelector<HTMLElement>(`[data-ply="${at}"]`);
  here?.setAttribute("aria-current", "step");
  if (here) {
    // Only the list may scroll, never the page.
    const top = here.offsetTop - steps.offsetTop;
    if (top < steps.scrollTop || top + here.offsetHeight > steps.scrollTop + steps.clientHeight)
      steps.scrollTop = top - steps.clientHeight / 2;
  }
}

function pause() {
  clearInterval(timer);
  timer = 0;
}

function go(ply: number, speak = true) {
  at = Math.min(Math.max(ply, 0), uci.length);
  if (at === uci.length) pause();
  render(speak);
  if (!timer) remember();
}

/** Keeps the address pointing at this move, so it can be shared. */
function remember() {
  if (!game) return;
  history.replaceState(null, "", `#v=${version.value}&game=${game.id}&at=${at}`);
}

// Drawing the scores

/** Height of a score: the middle is even, and a lead of four pawns is most of the way up. */
const height = (v: number) => 50 - 48 * Math.tanh(v / 400);

function chart(g: Game) {
  $("chart", SVGSVGElement).setAttribute("viewBox", `0 0 ${uci.length} 100`);
  $("even", SVGLineElement).setAttribute("x2", String(uci.length));
  $("book", SVGRectElement).setAttribute("width", String(g.book));
  for (const ours of [true, false]) {
    const points: string[] = [];
    g.ev.forEach((v, i) => {
      const ply = g.book + i + 1;
      if (v !== null && mine(ply, g) === ours) points.push(`${ply},${height(v).toFixed(1)}`);
    });
    $(ours ? "our-line" : "their-line", SVGPolylineElement).setAttribute("points", points.join(" "));
  }
}

// Choosing

function open(g: Game, ply = g.book) {
  pause();
  game = g;
  uci = g.uci.split(" ");
  sans = g.san.split(" ");
  positions = [pieces(START)];
  for (const m of uci) positions.push(after(positions.at(-1) as Position, m));
  flipped = !g.white;
  at = Math.min(Math.max(ply, 0), uci.length);
  $("why", HTMLParagraphElement).textContent = g.text;
  $("against", HTMLParagraphElement).textContent =
    `${g.opponent}. Hemorook has ${SIDE[g.white ? "w" : "b"].toLowerCase()}.`;
  seek.max = String(uci.length);
  steps.replaceChildren();
  for (let i = 0; i < sans.length; i += 2) {
    const li = steps.appendChild(document.createElement("li"));
    li.appendChild(document.createElement("span")).textContent = `${i / 2 + 1}.`;
    for (const ply of [i + 1, i + 2]) {
      if (ply > sans.length) break;
      const b = li.appendChild(document.createElement("button"));
      b.type = "button";
      // The slider and the buttons reach every move, so these stay out of the tab order.
      b.tabIndex = -1;
      b.dataset.ply = String(ply);
      b.textContent = sans[ply - 1] ?? "";
    }
  }
  chart(g);
  const pick = list.querySelector<HTMLInputElement>(`input[value="${g.id}"]`);
  if (pick) pick.checked = true;
  render(false);
}

const RESULT = { won: "Won", lost: "Lost", draw: "Drawn" };

/** Shows a release: its marks, its games, and one of them. */
async function show(id: string, name?: string, ply?: number) {
  pause();
  for (const e of document.querySelectorAll<HTMLElement>("[data-version]")) e.hidden = e.dataset.version !== id;
  version.value = id;
  let loading = releases.get(id);
  if (!loading) {
    loading = fetch(`games/${id}.json`).then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.json() as Promise<Release>;
    });
    releases.set(id, loading);
  }
  try {
    const got = await loading;
    if (version.value !== id) return;
    release = got;
  } catch {
    releases.delete(id);
    $("viewer", HTMLElement).hidden = true;
    $("lost", HTMLParagraphElement).hidden = false;
    return;
  }
  $("viewer", HTMLElement).hidden = false;
  $("lost", HTMLParagraphElement).hidden = true;
  for (const e of list.querySelectorAll("label")) e.remove();
  for (const g of release.picks) {
    const l = list.appendChild(document.createElement("label"));
    const input = l.appendChild(document.createElement("input"));
    input.type = "radio";
    input.name = "game";
    input.value = g.id;
    l.appendChild(document.createElement("span")).textContent = g.title;
    l.appendChild(document.createElement("small")).textContent =
      `${RESULT[g.result]} in ${Math.ceil(g.san.split(" ").length / 2)}`;
  }
  const g = release.picks.find((x) => x.id === name) ?? release.picks[0];
  if (g) open(g, g.id === name ? ply : undefined);
}

/** Follows a shared address. */
function follow(): boolean {
  const q = new URLSearchParams(location.hash.slice(1));
  const id = q.get("v");
  if (!id || ![...version.options].some((o) => o.value === id)) return false;
  const ply = Number.parseInt(q.get("at") ?? "", 10);
  show(id, q.get("game") ?? undefined, Number.isNaN(ply) ? undefined : ply).then(() =>
    $("viewer", HTMLElement).scrollIntoView(),
  );
  return true;
}

version.onchange = () => show(version.value, game?.id).then(remember);
list.addEventListener("change", (e) => {
  const g = release?.picks.find((x) => x.id === (e.target as HTMLInputElement).value);
  if (!g) return;
  open(g);
  remember();
});
const press = (id: string, run: () => void) => {
  $(id, HTMLButtonElement).onclick = () => {
    if (id !== "flip") pause();
    run();
  };
};
press("first", () => go(0));
press("back", () => go(at - 1));
press("next", () => go(at + 1));
press("last", () => go(uci.length));
press("flip", () => {
  flipped = !flipped;
  render(false);
});
play.onclick = () => {
  if (timer) {
    pause();
    return go(at);
  }
  if (at === uci.length) at = game?.book ?? 0;
  timer = window.setInterval(() => go(at + 1, false), 800);
  render(false);
};
seek.oninput = () => {
  pause();
  go(Number(seek.value), false);
};
steps.onclick = (e) => {
  const ply = e.target instanceof HTMLElement && e.target.dataset.ply;
  if (!ply) return;
  pause();
  go(Number(ply));
};
$("viewer", HTMLElement).addEventListener("keydown", (e) => {
  // Radios, menus and the slider already use the arrows.
  if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
  const to = { ArrowLeft: at - 1, ArrowRight: at + 1, Home: 0, End: uci.length }[e.key];
  if (to === undefined || e.altKey || e.ctrlKey || e.metaKey) return;
  e.preventDefault();
  pause();
  go(to);
});
window.addEventListener("hashchange", follow);

$("which", HTMLLabelElement).hidden = version.options.length < 2;
if (!follow()) show(version.value);
