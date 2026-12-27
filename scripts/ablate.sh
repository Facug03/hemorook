#!/usr/bin/env bash
# Usage: scripts/ablate.sh ENGINE NAME=BIT...   Is each search technique worth its place?
# Plays the engine against itself with one technique switched off, stopping when SPRT decides.
set -uo pipefail
ENG="$1"; shift
for f in "$@"; do
  n="${f%%=*}"; bit="${f##*=}"
  r=$(NAME_A=on NAME_B="no_$n" OPT_B="option.DevOff=$bit" ROUNDS="${ROUNDS:-300}" \
      "$(dirname "$0")/sprt.sh" "$ENG" "$ENG" 0 "${ELO1:-10}" 2>&1 \
      | grep -E '^Score of|^Elo diff|^SPRT|illegal|disconnect|on time' | tail -3 | tr '\n' ' ')
  echo "$n: $r"
done
