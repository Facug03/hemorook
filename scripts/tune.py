#!/usr/bin/env python3
"""Tunes the search numbers by playing (SPSA).

  tune.py ENGINE STATE.json GAMES     add GAMES games to the run kept in STATE.json, or start one

ENGINE is a build with `TUNING` set to true in src/search.blood, so the numbers are UCI options. Every
round nudges all of them at once, half up and half down at random, and plays the two sides of the
nudge against each other. The numbers then drift towards whatever wins. The plan is fixed by the GAMES
of the first call; later calls go on along the same plan. TC and CONCURRENCY come from the environment.

The result is a suggestion: copy the values to KNOB, build normally, and test them with scripts/sprt.sh.
"""
import concurrent.futures
import json
import os
import pathlib
import random
import re
import subprocess
import sys
import threading

ROOT = pathlib.Path(__file__).resolve().parent.parent
TC, WORKERS = os.environ.get("TC", "1+0.01"), int(os.environ.get("CONCURRENCY", "5"))
GAMES = 4  # per nudge: two openings, each with both colours
ALPHA, GAMMA = 0.602, 0.101
# The last nudge spans this share of a number's range to each side, and moves it by this share of that.
SPAN, RATE = 0.06, 0.06


def knobs(engine):
    out = subprocess.run([engine], input="uci\nquit\n", text=True, capture_output=True, timeout=20).stdout
    found = re.findall(r"option name (\w+) type spin default (\d+) min (\d+) max (\d+)", out)
    return {n: tuple(map(int, v)) for n, *v in found if n not in ("Hash", "Threads", "DevOff")}


def play(engine, plus, minus, seed):
    side = lambda name, v: ["-engine", f"name={name}", f"cmd={engine}"] + [f"option.{k}={round(x)}" for k, x in v.items()]
    cmd = [ROOT / ".tools/fastchess", *side("plus", plus), *side("minus", minus),
           "-each", "proto=uci", f"tc={TC}", "option.Hash=16",
           "-openings", f"file={ROOT}/.tools/8moves_v3.pgn", "format=pgn", "order=random", "-srand", str(seed), "-repeat",
           "-rounds", str(GAMES // 2), "-concurrency", "1", "-recover",
           "-draw", "movenumber=40", "movecount=8", "score=10", "-resign", "movecount=4", "score=700", "twosided=true"]
    out = subprocess.run(cmd, text=True, capture_output=True, timeout=600, cwd=ROOT / "results").stdout
    w, l, d = map(int, re.findall(r"Wins: (\d+), Losses: (\d+), Draws: (\d+)", out)[-1])
    return w, l, d, len(re.findall(r"Finished game .*on time", out))


def main(engine, path, games):
    engine, path = str(pathlib.Path(engine).resolve()), pathlib.Path(path)
    spec = knobs(engine)
    if not spec:
        raise SystemExit("this engine has no numbers to tune: build it with TUNING = true")
    if path.exists():
        st = json.loads(path.read_text())
        if st["spec"] != {k: list(v) for k, v in spec.items()} or st["tc"] != TC:
            raise SystemExit("the state file is from another set of numbers or time control")
    else:
        st = {"spec": {k: list(v) for k, v in spec.items()}, "tc": TC, "plan": int(games) // GAMES, "done": 0,
              "w": 0, "l": 0, "d": 0, "late": 0, "at": {k: float(v[0]) for k, v in spec.items()}, "path": []}
    n, slow = st["plan"], 0.1 * st["plan"]
    lock = threading.Lock()

    def step(i):
        rng = random.Random(i)
        k = min(i + 1, n)
        with lock:
            at = dict(st["at"])
        sign = {name: rng.choice((-1, 1)) for name in at}
        gap = {name: SPAN * (v[2] - v[1]) * (n / k) ** GAMMA for name, v in spec.items()}
        clamp = lambda name, x: min(max(x, spec[name][1]), spec[name][2])
        w, l, d, late = play(engine, {m: clamp(m, x + sign[m] * gap[m]) for m, x in at.items()},
                             {m: clamp(m, x - sign[m] * gap[m]) for m, x in at.items()}, i + 1)
        with lock:
            rate = RATE * ((slow + n) / (slow + k)) ** ALPHA
            for m in at:
                st["at"][m] = clamp(m, st["at"][m] + rate * gap[m] * (w - l) * sign[m])
            st["done"] += 1
            st["w"], st["l"], st["d"], st["late"] = st["w"] + w, st["l"] + l, st["d"] + d, st["late"] + late
            if st["done"] % 25 == 0:
                st["path"].append([st["done"], *(round(x, 1) for x in st["at"].values())])
                path.write_text(json.dumps(st) + "\n")
            if st["done"] % 250 == 0:
                print(st["done"] * GAMES, {m: round(x) for m, x in st["at"].items()}, "late", st["late"], flush=True)

    first = st["done"]
    with concurrent.futures.ThreadPoolExecutor(WORKERS) as pool:
        for f in [pool.submit(step, i) for i in range(first, first + int(games) // GAMES)]:
            f.result()
    path.write_text(json.dumps(st) + "\n")
    print(f"{st['done'] * GAMES} games, {st['w']}-{st['l']}-{st['d']}, {st['late']} lost on time")
    for m, x in st["at"].items():
        print(f"  {m:<14}{spec[m][0]:>6} -> {round(x)}")


if len(sys.argv) != 4:
    raise SystemExit(__doc__)
main(*sys.argv[1:])
