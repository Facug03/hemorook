#!/usr/bin/env bash
# Usage: scripts/sprt.sh NEW OLD [ELO0 ELO1]
# Defaults [0, 10] test for a gain; use -10 0 to show that a simplification loses nothing.
# With ID, AREA and IDEA in the environment, and COMMIT if there is one, the finished match is recorded
# in provenance/experiments.jsonl and its output kept in results/ID.log.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
run() {
  "$here/match.sh" "$1" "$2" "${PAIRS:-50000}" -sprt elo0="${3:-0}" elo1="${4:-10}" alpha=0.05 beta=0.05
}
if [ -z "${ID:-}" ]; then run "$@"; exit; fi
: "${AREA:?}" "${IDEA:?}"
log="$here/../results/$ID.log"; mkdir -p "$here/../results"
run "$@" 2>&1 | tee "$log"
python3 "$here/provenance.py" experiment "$log" id="$ID" area="$AREA" idea="$IDEA" ${COMMIT:+commit="$COMMIT"}
