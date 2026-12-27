"""Robustness check: every PV and best move must be legal, on random positions and settings."""
import pathlib
import random
import subprocess
import sys

import chess

root = pathlib.Path(__file__).parent.parent
eng = sys.argv[1] if len(sys.argv) > 1 else str(root / "build/hemorook")
random.seed(int(sys.argv[2]) if len(sys.argv) > 2 else 7)
p = subprocess.Popen([eng], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, bufsize=1)
def send(s): p.stdin.write(s + "\n")
def until(w):
    out = []
    while True:
        l = p.stdout.readline()
        if not l: raise SystemExit(f"engine died, code {p.wait()}")
        out.append(l.strip())
        if l.startswith(w): return out
send("uci"); until("uciok")
pvs = 0
for g in range(400):
    if g % 50 == 0:
        send(f"setoption name Threads value {1 + g // 50 % 3}"); send("ucinewgame"); send("isready"); until("readyok")
    b = chess.Board()
    for _ in range(random.randrange(2, 140)):
        if b.is_game_over(): break
        b.push(random.choice(list(b.legal_moves)))
    if not any(b.legal_moves): continue
    send("position startpos moves " + " ".join(m.uci() for m in b.move_stack))
    send(random.choice(["go nodes 20000", "go depth 7", "go movetime 30", "go wtime 200 btime 200 winc 10 binc 10"]))
    for l in until("bestmove"):
        w = l.split()
        if w[0] == "bestmove":
            c = b.copy(); c.push_uci(w[1])
            if len(w) > 3: c.push_uci(w[3])
        elif " pv " in l:
            c = b.copy(); pvs += 1
            for m in w[w.index("pv") + 1:]: c.push_uci(m)
send("quit"); p.wait(timeout=5)
print("ok,", pvs, "variations legal")
