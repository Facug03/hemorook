"""Protocol check: stop, ponder, isready during search, quit, clocks, draws and mates."""
import pathlib
import subprocess
import sys
import threading
import time

eng = sys.argv[1] if len(sys.argv) > 1 else str(pathlib.Path(__file__).parent.parent / "build/hemorook")

class E:
    def __init__(s):
        s.p = subprocess.Popen([eng], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, bufsize=1)
        s.kill = threading.Timer(40, s.p.kill); s.kill.start()
    def send(s, x): s.p.stdin.write(x + "\n")
    def until(s, w):
        t = time.time(); last = ""
        while True:
            l = s.p.stdout.readline()
            if not l: raise SystemExit(f"engine died waiting for {w}")
            if l.startswith(w): return l.strip(), time.time() - t, last
            if " score " in l: last = l
    def quit(s):
        s.send("quit"); assert s.p.wait(timeout=5) == 0; s.kill.cancel()

e = E()
e.send("uci"); e.until("uciok")
for th in (1, 4):
    e.send(f"setoption name Threads value {th}")
    e.send("position startpos"); e.send("go infinite"); time.sleep(0.4)
    e.send("isready"); assert e.until("readyok")[1] < 0.2
    e.send("stop"); assert e.until("bestmove")[1] < 0.2
    e.send("go infinite"); e.send("debug on"); e.send("nonsense"); time.sleep(0.1)
    e.send("stop"); assert e.until("bestmove")[1] < 0.2
    e.send("go infinite"); time.sleep(0.1); e.send("position startpos"); assert e.until("bestmove")[1] < 0.2
    e.send("position startpos moves e2e4 e7e5"); e.send("go ponder wtime 3000 btime 3000")
    time.sleep(0.8); e.send("ponderhit"); assert e.until("bestmove")[1] < 1.5
    e.send("go wtime 60 btime 60"); assert e.until("bestmove")[1] < 0.06
    e.send("go wtime -50 btime 1000"); assert e.until("bestmove")[1] < 0.1
    e.send("go movetime 300"); assert 0.2 < e.until("bestmove")[1] < 0.4
    e.send("position fen 6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1"); e.send("go depth 6")
    m, _, info = e.until("bestmove"); assert m.split()[1] == "d1d8" and "mate 1" in info, (m, info)
    e.send("position fen 7k/5Q2/6K1/8/8/8/8/8 b - - 0 1"); e.send("go depth 3"); assert "0000" in e.until("bestmove")[0]
    e.send("position fen 8/8/4k3/8/8/3NK3/8/8 w - - 0 1"); e.send("go depth 8")
    w = e.until("bestmove")[2].split(); assert w[w.index("score") + 1] == "cp" and abs(int(w[w.index("score") + 2])) <= 2, w
    e.send("position fen bad fen here"); e.send("isready"); e.until("readyok")
e.send("position startpos"); e.send("go infinite"); time.sleep(0.2); e.quit()
print("ok")
