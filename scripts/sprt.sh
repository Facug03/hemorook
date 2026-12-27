#!/usr/bin/env bash
# Usage: scripts/sprt.sh NEW OLD [ELO0 ELO1]
# Defaults [0, 10] test for a gain; use -10 0 to show that a simplification loses nothing.
set -euo pipefail
exec "$(dirname "$0")/match.sh" "$1" "$2" "${PAIRS:-50000}" \
  -sprt elo0="${3:-0}" elo1="${4:-10}" alpha=0.05 beta=0.05
