"""Writes scripts/openings.epd: random 8-ply lines the engine scores as roughly balanced."""
import pathlib
import random

import chess
import chess.engine

here = pathlib.Path(__file__).parent
random.seed(1070)
seen = set()
with chess.engine.SimpleEngine.popen_uci(str(here.parent / "build/hemorook")) as eng:
    while len(seen) < 2000:
        b = chess.Board()
        for _ in range(8):
            moves = list(b.legal_moves)
            if not moves:
                break
            b.push(random.choice(moves))
        if b.is_game_over() or b.is_check() or b.epd() in seen:
            continue
        s = eng.analyse(b, chess.engine.Limit(nodes=15000))["score"].white().score(mate_score=9999)
        if abs(s) <= 70:
            seen.add(b.epd())
(here / "openings.epd").write_text("\n".join(sorted(seen)) + "\n")
