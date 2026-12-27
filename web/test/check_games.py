#!/usr/bin/env python3
"""Replays the positions written by engine.test.ts with python-chess: FEN, legal moves, notation, end of game."""
import json
import sys

import chess

ENDS = {"checkmate": "CHECKMATE", "stalemate": "STALEMATE", "material": "INSUFFICIENT_MATERIAL",
        "fifty": "FIFTY_MOVES", "repetition": "THREEFOLD_REPETITION"}
seen = 0
for line in open(sys.argv[1]):
    r = json.loads(line)
    b = chess.Board()
    sans = []
    for u in r["moves"]:
        m = chess.Move.from_uci(u)
        sans.append(b.san(m))
        b.push(m)
    assert r["sans"] == sans, b.fen()
    assert r["legal"] == {m.uci(): b.san(m) for m in b.legal_moves}, b.fen()
    assert r["check"] == b.is_check(), b.fen()
    # The en passant square is left out when no capture is possible.
    assert r["fen"].split() == b.fen(en_passant="xfen").split(), (r["fen"], b.fen())
    if r["status"] != "play":
        end = {"fifty": b.is_fifty_moves(), "repetition": b.is_repetition(3)}.get(r["status"])
        o = b.outcome()
        assert end or (o and o.termination.name == ENDS[r["status"]]), (r["status"], o)
    seen += 1
print(f"{seen} positions agree with python-chess")
