#!/usr/bin/env bash
# Usage: scripts/sprt.sh NEW OLD [ELO0 ELO1]
# The bounds are in normalized Elo, about half as much in plain Elo on a clock. They test for a gain: 0 and 20 on a
# clock, 0 and 10 with NODES. Use -10 0 to show that a repair or a simplification loses nothing.
# A match without a verdict stops after 5,000 games on a clock and 20,000 with NODES. A change tested for a gain then
# stays only if the last LLR is above zero.
# Openings are uneven and each is played twice, so fewer games end in a draw. NODES=20000 gives each side that many
# positions a move instead of a clock: far quicker, but only fair to changes that leave the speed alone.
# With ID, AREA and IDEA in the environment, and COMMIT if there is one, the finished match is recorded
# in provenance/experiments.jsonl and its output kept in results/ID.log.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
export BOOK="${BOOK:-UHO_4060_v4.epd}" RESIGN="${RESIGN:-movecount=3 score=400}"
pairs=2500 gain=20
if [ -n "${NODES:-}" ]; then
  pairs=10000 gain=10
  export TC=inf OPT_A="${OPT_A:-} nodes=$NODES" OPT_B="${OPT_B:-} nodes=$NODES"
fi
run() {
  "$here/match.sh" "$1" "$2" "${PAIRS:-$pairs}" -sprt elo0="${3:-0}" elo1="${4:-$gain}" alpha=0.05 beta=0.05
}
if [ -z "${ID:-}" ]; then run "$@"; exit; fi
: "${AREA:?}" "${IDEA:?}"
log="$here/../results/$ID.log"; mkdir -p "$here/../results"
run "$@" 2>&1 | tee "$log"
python3 "$here/provenance.py" experiment "$log" id="$ID" area="$AREA" idea="$IDEA" ${COMMIT:+commit="$COMMIT"}
