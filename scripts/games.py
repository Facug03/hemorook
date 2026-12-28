#!/usr/bin/env python3
"""Picks the games of one version that the site shows, and checks them against the recorded results.

  games.py SHA256     for a row of provenance/results.jsonl, from results/gauntlet-SHA256-OPPONENT.pgn

Writes provenance/games/SHA256.json. Needs python-chess: train/.venv/bin/python scripts/games.py ...
The rules are in `picks`. They only read the games, so running it again gives the same choice.
"""
import json
import pathlib
import re
import statistics
import sys

import chess
import chess.pgn

ROOT = pathlib.Path(__file__).resolve().parent.parent
# Weakest first. A new opponent in provenance.py needs its place here.
STRENGTH = ["sf-3000", "sf-3190", "sfn-10000", "sfn-40000", "sfn-none"]
VALUE = {chess.PAWN: 1, chess.KNIGHT: 3, chess.BISHOP: 3, chess.ROOK: 5, chess.QUEEN: 9, chess.KING: 0}
MATE = 100000
# Games that leave the opening book with a bigger edge than this, in centipawns, are not picked.
FAIR = 60
WHY = {chess.Termination.CHECKMATE: "mate", chess.Termination.STALEMATE: "stalemate"}


def opponent(key):
    level = key.split("-")[1]
    if level == "none":
        return "Full Stockfish, no limit but the clock"
    return f"Full Stockfish, up to {int(level):,} positions a move" if key[:3] == "sfn" else f"Stockfish at {level}"


def score(text):
    """Centipawns from the mover's side; a mate in n moves is MATE - n."""
    if "M" not in text:
        return round(float(text) * 100)
    n = int(text.split("M")[1])
    return -(MATE - n) if text[0] == "-" else MATE - n


def read(path, key):
    with open(path) as f:
        while g := chess.pgn.read_game(f):
            yield Game(g, key)


class Game:
    def __init__(self, g, key):
        self.key, self.round = key, int(g.headers["Round"])
        self.white = g.headers["White"] == "engine"
        self.result = {"1/2-1/2": "draw", "1-0": "won" if self.white else "lost", "0-1": "lost" if self.white else "won"}[
            g.headers["Result"]]
        self.opening = g.headers.get("Opening", "")
        self.uci, self.san, self.ev, self.depth, self.ms, self.nodes, self.up = [], [], [], [], [], [], []
        self.book = 0
        board = g.board()
        if board.fen() != chess.STARTING_FEN:
            raise SystemExit("a game does not start from the initial position")
        for node in g.mainline():
            self.san.append(board.san(node.move))
            self.uci.append(node.move.uci())
            board.push(node.move)
            mine = (len(self.uci) % 2 == 1) == self.white
            said = re.match(r"([+-]?[\d.]+|[+-]M\d+|)/(\d+) ([\d.]+)s", node.comment)
            if said:
                # Always from Hemorook's side. An engine may move without giving a score.
                self.ev.append(None if not said[1] else score(said[1]) if mine else -score(said[1]))
                self.depth.append(int(said[2]))
                self.ms.append(round(float(said[3]) * 1000))
                seen = re.search(r"\bn=(\d+)", node.comment)
                if seen and mine:
                    self.nodes.append(int(seen[1]))
            else:
                if node.comment != "book" or self.book != len(self.uci) - 1:
                    raise SystemExit(f"{key} round {self.round}: cannot read the comment {node.comment!r}")
                self.book += 1
            total = sum(VALUE[p.piece_type] * (1 if p.color == self.white else -1) for p in board.piece_map().values())
            self.up.append(total)
        over = board.outcome()
        if not over and (board.is_repetition(3) or board.halfmove_clock >= 100):
            over = chess.Outcome(chess.Termination.THREEFOLD_REPETITION, None)
        if over and {None: "draw", self.white: "won"}.get(over.winner, "lost") != self.result:
            raise SystemExit(f"{key} round {self.round}: the board says otherwise than the result")
        self.end = WHY.get(over.termination, "draw") if over else "stopped"

    @property
    def moves(self):
        return (len(self.uci) + 1) // 2

    @property
    def fair(self):
        return len(self.ev) > 1 and None not in self.ev[:2] and abs(self.ev[0] + self.ev[1]) / 2 <= FAIR

    def deficit(self):
        """The most material it was behind for three full moves on end."""
        return max([-max(self.up[i:i + 6]) for i in range(len(self.up) - 5)], default=0)

    def trouble(self):
        """The worst position that both engines agreed on, one move after the other."""
        return max([-max(a, b) for a, b in zip(self.ev, self.ev[1:]) if a is not None and b is not None], default=0)

    def export(self, rule, title, text):
        return {
            "id": rule, "title": title, "text": text, "opponent": opponent(self.key), "round": self.round,
            "white": self.white, "result": self.result, "end": self.end, "opening": self.opening, "book": self.book,
            "uci": " ".join(self.uci), "san": " ".join(self.san), "ev": self.ev, "depth": self.depth, "ms": self.ms,
        }


def picks(games):
    """Each rule takes the first game in its order that no earlier rule took."""
    taken, out = set(), []
    strongest = lambda g: -STRENGTH.index(g.key)
    won = [g for g in games if g.result == "won" and g.fair]

    def take(rule, title, text, found):
        if any(id(g) in taken for g in found):
            raise AssertionError(rule)
        for i, g in enumerate(found, 1):
            taken.add(id(g))
            if len(found) == 1:
                out.append(g.export(rule, title, text(g)))
            else:
                out.append(g.export(f"{rule}-{i}", f"{title}, {'white' if g.white else 'red'}", text(g)))

    def best(pool, order):
        return sorted((g for g in pool if id(g) not in taken), key=lambda g: (*order(g), g.round, not g.white))[:1]

    ending = lambda g: {"mate": "mate on the board", "stopped": "stopped when both engines agreed"}.get(g.end, "a draw on the board")
    if g := best(won, lambda g: (strongest(g), len(g.uci))):
        take("best-win", "Best win", lambda g: f"The shortest win against the strongest opponent it beat. {g.moves} moves, {ending(g)}.", g)
    if g := best([g for g in won if g.end == "mate"], lambda g: (len(g.uci), strongest(g))):
        take("mate", "Fastest mate", lambda g: f"The shortest win that was played out to mate. {g.moves} moves.", g)
    if g := best([g for g in won if g.deficit() >= 2], lambda g: (-g.deficit(), len(g.uci))):
        take("sacrifice", "Down in material",
             lambda g: f"Won after being {g.deficit()} points of material behind for three moves or more. {g.moves} moves, {ending(g)}.", g)
    if g := best([g for g in won if g.trouble() >= 100], lambda g: (-g.trouble(), len(g.uci))):
        take("comeback", "Biggest comeback",
             lambda g: f"Both engines had Hemorook at least {g.trouble() / 100:.1f} pawns worse, and it won. "
                       f"{g.moves} moves, {ending(g)}.", g)
    pairs = {}
    for g in won:
        pairs.setdefault((g.key, g.round), []).append(g)
    pairs = [p for p in pairs.values() if len(p) == 2 and not any(id(g) in taken for g in p)]
    if pairs:
        p = min(pairs, key=lambda p: (strongest(p[0]), sum(len(g.uci) for g in p), p[0].round))
        take("both", "Same opening, both sides",
             lambda g: f"One of two wins from the same opening, one with each colour. {g.moves} moves, {ending(g)}.",
             sorted(p, key=lambda g: not g.white))
    if g := best([g for g in games if g.result == "lost" and g.fair], lambda g: (strongest(g), len(g.uci))):
        take("loss", "Worst loss", lambda g: f"The shortest loss against the strongest opponent. {g.moves} moves, {ending(g)}.", g)
    return out


def main(sha):
    rows = [json.loads(x) for x in (ROOT / "provenance/results.jsonl").read_text().splitlines()]
    row = next((r for r in rows if r["sha256"] == sha), None)
    if not row:
        raise SystemExit(f"no recorded result for {sha}")
    games = []
    for key, want in row["games"].items():
        here = list(read(ROOT / f"results/gauntlet-{sha}-{key}.pgn", key))
        got = [sum(g.result == r for g in here) for r in ("won", "lost", "draw")]
        if got != [want["w"], want["l"], want["d"]]:
            raise SystemExit(f"{key}: the games say {got}, the record says {want}")
        games += here
    seen = [n for g in games for n in g.nodes]
    out = {"engine": row["engine"], "date": row["date"], "total": len(games), "stopped": sum(g.end == "stopped" for g in games),
           "fair": sum(g.fair for g in games), "nodes": round(statistics.median(seen)) if seen else None, "picks": picks(games)}
    path = ROOT / f"provenance/games/{sha}.json"
    path.parent.mkdir(exist_ok=True)
    path.write_text(json.dumps(out, separators=(",", ":")) + "\n")
    print(path.name, path.stat().st_size, "bytes;", out["stopped"], "of", out["total"], "stopped early;", out["fair"], "fair")
    for p in out["picks"]:
        print(f"  {p['id']:<11}{p['opponent']:<50} R{p['round']} {'white' if p['white'] else 'red':<6}{p['text']}")


main(*sys.argv[1:])
