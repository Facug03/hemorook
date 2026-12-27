#!/usr/bin/env bash
# Usage: scripts/ablate.sh ENGINE "NAME=BIT=IDEA"...   Is each search technique worth its place?
# Plays the engine against itself with one technique switched off until SPRT decides. IDEA is the
# technique in plain words: with it, the match is recorded in provenance/experiments.jsonl as NAME.
set -uo pipefail
ENG="$1"; shift
for f in "$@"; do
  IFS='=' read -r n bit idea <<< "$f"
  log="results/ablate-$n.log"
  ID="${idea:+$n}" IDEA="$idea" AREA=search NAME_A=on NAME_B="no_$n" OPT_B="option.DevOff=$bit" PAIRS="${PAIRS:-500}" \
    "$(dirname "$0")/sprt.sh" "$ENG" "$ENG" > "$log" 2>&1
  echo "$n | $(grep -E '^Elo|^LLR|^Games' "$log" | tail -3 | tr '\n' ' ') | time losses: $(grep -cE 'on time' "$log")"
done
