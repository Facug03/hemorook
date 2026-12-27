#!/usr/bin/env bash
# Usage: scripts/sprt.sh NEW OLD [ELO0 ELO1]
# Sequential test: stops as soon as NEW is shown better than ELO0 (H1) or no better (H0).
set -euo pipefail
exec "$(dirname "$0")/match.sh" "$1" "$2" "${ROUNDS:-10000}" \
  -sprt elo0="${3:-0}" elo1="${4:-10}" alpha=0.05 beta=0.05
