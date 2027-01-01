#!/usr/bin/env python3
"""Who built this, with what, and how good it came out.

  provenance.py session TRANSCRIPT.jsonl   record a Claude Code session (totals only, no content)
  provenance.py gauntlet NAME ENGINE       play the fixed reference gauntlet and record the score;
                                           Hemorook is named "hemorook VERSION, WHAT CHANGED";
                                           COMMIT=HASH in the environment if ENGINE is not from HEAD
  provenance.py experiment LOG id=X area=search idea="..." [commit=HASH] [void="why it does not count"]
                                           record one match between two builds from the runner's output
  provenance.py rival NAME LOG...          record the games of one version against another engine, added up
  provenance.py report                     print both, plus lines per model from the commit trailers

A session is one row in provenance/sessions.jsonl, replaced when recorded again. A gauntlet is one
row in provenance/results.jsonl. An experiment is one row in provenance/experiments.jsonl, cited by
the decisions in log/. Games against another engine are one row in provenance/rivals.jsonl for each version
and engine, replaced when recorded again. The gauntlet takes any UCI engine, so engines built by other
models, other harnesses or by hand are measured with the same ruler.
"""
import collections
import datetime
import hashlib
import json
import math
import os
import pathlib
import re
import shutil
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SESSIONS, RESULTS = ROOT / "provenance/sessions.jsonl", ROOT / "provenance/results.jsonl"
EXPERIMENTS, RIVALS = ROOT / "provenance/experiments.jsonl", ROOT / "provenance/rivals.jsonl"
AREAS = ("search", "evaluation", "speed", "testing", "tooling", "site")
TRAILER = re.compile(r"^Assisted-by: (.+?)(?:/(\S+))? \[(.+?)\]", re.M)
# Reference opponents: never change these rows, add new ones, or old results stop comparing.
# Weaker levels lose every game and say nothing. "sfn" is Stockfish at full strength, held to N positions a move, or to
# nothing but the clock.
LIMIT = "option.UCI_LimitStrength=true option.UCI_Elo="
REFS = [("sf-3000", LIMIT + "3000"), ("sf-3190", LIMIT + "3190"),
        ("sfn-10000", "nodes=10000"), ("sfn-40000", "nodes=40000"), ("sfn-none", "")]


def rows(p):
    return [json.loads(l) for l in p.read_text().splitlines()] if p.exists() else []


def session(path):
    # Subagents log to their own files next to the session; a fork repeats some of its parent's lines.
    agents = sorted(pathlib.Path(path).with_suffix("").glob("subagents/**/*.jsonl"))
    lines, seen = [], set()
    for file in [pathlib.Path(path), *agents]:
        for j in map(json.loads, file.read_text().splitlines()):
            if j.get("uuid") is None or j["uuid"] not in seen:
                lines.append(j)
                seen.add(j.get("uuid"))
    models, versions, efforts, tools = (collections.Counter() for _ in range(4))
    usage, errors, prompts, stamps = {}, 0, 0, []
    for j in lines:
        kind, msg = j.get("type"), j.get("message") or {}
        if kind in ("user", "assistant") and "timestamp" in j:
            stamps.append(datetime.datetime.fromisoformat(j["timestamp"].replace("Z", "+00:00")))
        blocks = msg.get("content") if isinstance(msg.get("content"), list) else []
        if kind == "assistant":
            # One request is logged once per content block: keep its last usage only.
            usage[j.get("requestId") or j["uuid"]] = (msg.get("model"), msg.get("usage") or {})
            versions[j.get("version")] += 1
            efforts[str(j.get("effort"))] += 1
            tools.update(b["name"] for b in blocks if b.get("type") == "tool_use")
        elif kind == "user":
            errors += sum(1 for b in blocks if b.get("type") == "tool_result" and b.get("is_error"))
            prompts += (j.get("origin") or {}).get("kind") == "human"
        elif kind == "attachment":  # messages typed while the agent was working
            a = j["attachment"]
            prompts += a.get("type") == "queued_command" and (a.get("origin") or {}).get("kind") == "human"
    tok = collections.Counter()
    for model, u in usage.values():
        models[model] += 1
        for k in ("input_tokens", "output_tokens", "cache_read_input_tokens", "cache_creation_input_tokens"):
            tok[k] += u.get(k) or 0
    stamps.sort()
    # Gaps over ten minutes are waiting, not work.
    active = sum(min((b - a).total_seconds(), 600) for a, b in zip(stamps, stamps[1:]))
    row = {
        "id": hashlib.sha256(pathlib.Path(path).stem.encode()).hexdigest()[:12],
        "date": stamps[0].date().isoformat(), "harness": "Claude Code", "harness_versions": sorted(filter(None, versions)),
        "requests_by_model": dict(models), "effort": dict(efforts), **tok,
        "tool_calls": sum(tools.values()), "tool_errors": errors, "tools": dict(tools.most_common()),
        "subagents": len(agents), "human_prompts": prompts, "active_hours": round(active / 3600, 2),
    }
    keep = [r for r in rows(SESSIONS) if r["id"] != row["id"]] + [row]
    SESSIONS.write_text("".join(json.dumps(r) + "\n" for r in keep))
    print(json.dumps(row, indent=1))


def experiment(log, args):
    given = dict(a.split("=", 1) for a in args)
    if not {"id", "area", "idea"} <= given.keys() <= {"id", "area", "idea", "commit", "void"} or given["area"] not in AREAS:
        raise SystemExit(f"needs id, idea and area (one of {', '.join(AREAS)}); may take commit and void")
    text = pathlib.Path(log).read_text()

    def last(pattern):
        found = re.findall(pattern, text)
        return found[-1] if found else None

    head = last(r"Results of (\S+) vs (\S+) \(([^,]+), (\d+)t, (\d+)MB, (\S+)\)")
    if head:  # fastchess
        w, l, d = map(int, last(r"Wins: (\d+), Losses: (\d+), Draws: (\d+)"))
        gain, margin = map(float, last(r"(?m)^Elo: (\S+) \+/- ([\d.]+)"))
    else:  # cutechess-cli, only for matches played before the switch
        *names, w, l, d = last(r"Score of (\S+) vs (\S+): (\d+) - (\d+) - (\d+)")
        w, l, d = int(w), int(l), int(d)
        gain, margin = map(float, last(r"Elo difference: (\S+) \+/- ([\d.]+)"))
        head = (*names, None, None, None, None)
    pairs = last(r"Ptnml\(0-2\): \[([\d, ]+)\]")
    sprt, done = last(r"LLR: (\S+) .*\[(\S+), (\S+)\]"), last(r"SPRT .* completed - (H[01]) was accepted")
    row = {
        "id": given["id"], "date": datetime.date.fromtimestamp(os.path.getmtime(log)).isoformat(),
        "area": given["area"], "idea": given["idea"], "commit": given.get("commit"),
        "a": head[0], "b": head[1], "tc": head[2], "w": w, "l": l, "d": d,
        "pairs": [int(n) for n in pairs.split(",")] if pairs else None, "elo": gain, "margin": margin,
        "llr": float(sprt[0]) if sprt else None, "bounds": [float(sprt[1]), float(sprt[2])] if sprt else None,
        "time_losses": len(re.findall(r"Finished game .*on time", text)) if sprt else None,
        "verdict": "void" if "void" in given else {"H1": "gain", "H0": "no gain"}.get(done, "inconclusive"),
        "void": given.get("void"),
    }
    old = rows(EXPERIMENTS)
    at = next((i for i, r in enumerate(old) if r["id"] == row["id"]), len(old))
    old[at:at + 1] = [row]
    EXPERIMENTS.write_text("".join(json.dumps(r) + "\n" for r in old))
    print(json.dumps(row))


def rival(name, logs):
    seen, wld, pairs, late = set(), [0, 0, 0], [0] * 5, 0
    for log in logs:
        text = pathlib.Path(log).read_text()
        seen.add(re.findall(r"Results of hemorook-(\S+) vs (\S+) \(([^,]+),", text)[-1])
        wld = [a + int(b) for a, b in zip(wld, re.findall(r"Wins: (\d+), Losses: (\d+), Draws: (\d+)", text)[-1])]
        pairs = [a + int(b) for a, b in zip(pairs, re.findall(r"Ptnml\(0-2\): \[([\d, ]+)\]", text)[-1].split(","))]
        late += len(re.findall(r"Finished game .*on time", text))
    if len(seen) != 1 or sum(wld) != 2 * sum(pairs):
        raise SystemExit(f"not finished matches of one version, engine and clock: {seen}, {wld}, {pairs}")
    version, _, tc = seen.pop()
    row = {"version": version, "rival": name, "date": datetime.date.fromtimestamp(max(map(os.path.getmtime, logs))).isoformat(),
           "tc": tc, "w": wld[0], "l": wld[1], "d": wld[2], "pairs": pairs, "time_losses": late}
    old = rows(RIVALS)
    at = next((i for i, r in enumerate(old) if (r["version"], r["rival"]) == (version, name)), len(old))
    old[at:at + 1] = [row]
    RIVALS.write_text("".join(json.dumps(r) + "\n" for r in old))
    print(json.dumps(row))


def elo(s):
    s = min(max(s, 1e-3), 1 - 1e-3)
    return -400 * math.log10(1 / s - 1)


def gauntlet(name, engine):
    sf, games = shutil.which("stockfish"), {}
    tc, rounds = os.environ.get("TC", "5+0.05"), os.environ.get("ROUNDS", "50")
    if not sf:
        raise SystemExit("stockfish is not installed")
    ver = subprocess.run([sf], input="uci\nquit\n", text=True, capture_output=True).stdout.split("id name ")[1].split("\n")[0]
    sha = hashlib.sha256(pathlib.Path(engine).read_bytes()).hexdigest()[:16]
    for ref, options in REFS:
        env = dict(os.environ, NAME_A="engine", NAME_B=ref, TC=tc, OPT_B=options, PGN=f"results/gauntlet-{sha}-{ref}.pgn")
        out = subprocess.run([ROOT / "scripts/match.sh", engine, sf, rounds], env=env, text=True, capture_output=True).stdout
        w, l, d = map(int, re.findall(r"Wins: (\d+), Losses: (\d+), Draws: (\d+)", out)[-1])
        if late := len(re.findall(r"Finished game .*on time", out)):
            print(f"{ref}: {late} games lost on time", flush=True)
        n = w + l + d
        s = (w + d / 2) / n
        err = 1.96 * math.sqrt(max((w * (1 - s) ** 2 + l * s ** 2 + d * (0.5 - s) ** 2) / n, 1e-9) / n)
        games[ref] = {"w": w, "l": l, "d": d, "elo_diff": round(elo(s)), "ci95": [round(elo(s - err)), round(elo(s + err))]}
        print(ref, games[ref], flush=True)
    git = lambda *a: subprocess.run(["git", "-C", str(ROOT), *a], text=True, capture_output=True).stdout.strip()
    commit = os.environ.get("COMMIT") or git("rev-parse", "--short", "HEAD")
    row = {"date": datetime.date.today().isoformat(), "engine": name, "tc": tc, "reference": ver,
           "sha256": sha,
           "commit": commit if name.startswith("hemorook") else None, "games": games}
    with open(RESULTS, "a") as f:
        f.write(json.dumps(row) + "\n")


def report():
    print("## Sessions\n")
    print("| Date | Harness | Model (requests) | Output tokens | Tools (failed) | Prompts | Active h |\n|---|---|---|--:|--:|--:|--:|")
    for r in rows(SESSIONS):
        m = ", ".join(f"{k} ({v})" for k, v in r["requests_by_model"].items())
        head = f"| {r['date']} | {r['harness']} {'/'.join(r['harness_versions'])} | {m} | {r['output_tokens']:,}"
        print(f"{head} | {r['tool_calls']} ({r['tool_errors']}) | {r['human_prompts']} | {r['active_hours']} |")
    print("\n## Results\n\n| Date | Engine | TC | " + " | ".join(n for n, _ in REFS) + " |\n|---|---|---|" + "---|" * len(REFS))
    for r in rows(RESULTS):
        cells = [f"{g['w']}-{g['l']}-{g['d']} ({g['elo_diff']:+d})" if (g := r["games"].get(n)) else "" for n, _ in REFS]
        print(f"| {r['date']} | {r['engine']} | {r['tc']} | " + " | ".join(cells) + " |")
    log = subprocess.run(["git", "-C", str(ROOT), "log", "--numstat", "--format=%x00%B%x01"], text=True, capture_output=True).stdout
    skip = ("src/net_data.blood", "scripts/openings.epd", "web/bun.lock")
    by = collections.defaultdict(lambda: [0, 0, 0, 0, 0])
    for c in filter(None, log.split("\0")):
        body, _, stat = c.partition("\x01")
        t = TRAILER.search(body)
        row = by[f"{t[1]} {t[2] or ''} [{t[3]}]" if t else "human / undeclared"]
        row[0] += 1
        for a, d, f in re.findall(r"^(\d+)\t(\d+)\t(.+)$", stat, re.M):
            if f not in skip:
                at = 3 if f.startswith("web/") else 1
                row[at] += int(a)
                row[at + 1] += int(d)
    print("\n## Commits\n\n| Made with | Commits | Engine + | Engine - | Web + | Web - |\n|---|--:|--:|--:|--:|--:|")
    for k, v in by.items():
        print(f"| {k} | " + " | ".join(map(str, v)) + " |")


cmd = sys.argv[1:]
if cmd[:1] == ["session"] and len(cmd) == 2: session(cmd[1])
elif cmd[:1] == ["experiment"] and len(cmd) >= 5: experiment(cmd[1], cmd[2:])
elif cmd[:1] == ["rival"] and len(cmd) >= 3: rival(cmd[1], cmd[2:])
elif cmd[:1] == ["gauntlet"] and len(cmd) == 3: gauntlet(cmd[1], cmd[2])
elif cmd == ["report"]: report()
else: raise SystemExit(__doc__)
