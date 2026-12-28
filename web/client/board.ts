// What the playable board and the replay board share.

export type Side = "w" | "b";
export type Kind = "p" | "n" | "b" | "r" | "q" | "k";
export interface Man {
  side: Side;
  kind: Kind;
}
/** Men by square. */
export type Position = Record<string, Man>;
export const SIDE: Record<Side, string> = { w: "White", b: "Red" };

/** The element with this id. The page and its script ship together, so a missing one is a bug. */
export function $<T extends Element>(id: string, type: new () => T): T {
  const e = document.getElementById(id);
  if (!(e instanceof type)) throw new Error(`#${id} is missing`);
  return e;
}

/** Name of the square at a screen index, counted from the top left. */
export const nameOf = (i: number, flipped: boolean) => {
  const j = flipped ? 63 - i : i;
  return `${"abcdefgh".charAt(j % 8)}${8 - (j >> 3)}`;
};
export const light = (i: number) => ((i >> 3) + i) % 2 === 0;

/** The men of a FEN, by square. */
export function pieces(fen: string): Position {
  const out: Position = {};
  const rows = fen.split(" ")[0]?.split("/") ?? [];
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

export function icon(p: Man): SVGSVGElement {
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("class", p.side);
  svg.setAttribute("aria-hidden", "true");
  svg.appendChild(document.createElementNS(NS, "use")).setAttribute("href", `#${p.kind}`);
  return svg;
}

/** Writes the file or the rank on a square at the edge of the screen. */
export function label(b: HTMLElement, i: number, sq: string) {
  const add = (cls: string, text: string) => {
    const e = b.appendChild(document.createElement("b"));
    e.className = cls;
    e.setAttribute("aria-hidden", "true");
    e.textContent = text;
  };
  if (i >= 56) add("f", sq.charAt(0));
  if (i % 8 === 0) add("r", sq.charAt(1));
}

/** The position after a legal move: castling, en passant and promotion are told apart by the squares. */
export function after(p: Position, move: string): Position {
  const q = { ...p };
  const from = move.slice(0, 2);
  const to = move.slice(2, 4);
  const man = q[from];
  if (!man) throw new Error(`no piece on ${from}`);
  delete q[from];
  if (man.kind === "p" && from.charAt(0) !== to.charAt(0) && !q[to]) delete q[to.charAt(0) + from.charAt(1)];
  q[to] = move.length > 4 ? { side: man.side, kind: move.charAt(4) as Man["kind"] } : man;
  if (man.kind === "k" && from.charAt(0) === "e" && (to.charAt(0) === "g" || to.charAt(0) === "c")) {
    const rank = from.charAt(1);
    const [rook, land] = to.charAt(0) === "g" ? [`h${rank}`, `f${rank}`] : [`a${rank}`, `d${rank}`];
    if (q[rook]) q[land] = q[rook];
    delete q[rook];
  }
  return q;
}
