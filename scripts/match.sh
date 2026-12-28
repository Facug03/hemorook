#!/usr/bin/env bash
# Usage: scripts/match.sh ENGINE_A ENGINE_B [PAIRS] [extra fastchess arguments]
# Every opening is played twice, colours reversed. TC, HASH and CONCURRENCY come from the environment.
# PGN names the file for the games, which must not exist yet.
# Keep CONCURRENCY below the core count: an overloaded machine loses games on time, not on merit.
set -euo pipefail
cd "$(dirname "$0")/.."
A="$1"; B="$2"; PAIRS="${3:-100}"; shift $(( $# < 3 ? $# : 3 ))
[ -x .tools/fastchess ] || scripts/get_tools.sh >&2
mkdir -p results
[ ! -e "${PGN:-}" ] || { echo "$PGN already exists" >&2; exit 1; }
# shellcheck disable=SC2086  # OPT_A and OPT_B hold several arguments
exec .tools/fastchess \
  -engine name="${NAME_A:-A}" cmd="$A" ${OPT_A:-} \
  -engine name="${NAME_B:-B}" cmd="$B" ${OPT_B:-} \
  -each proto=uci tc="${TC:-8+0.08}" option.Hash="${HASH:-16}" \
  -openings file=.tools/8moves_v3.pgn format=pgn order=random -srand "${SEED:-$RANDOM}" -repeat \
  -rounds "$PAIRS" -concurrency "${CONCURRENCY:-5}" -recover -ratinginterval 50 -scoreinterval 1000 \
  -draw movenumber=40 movecount=8 score=10 -resign movecount=4 score=700 twosided=true \
  -pgnout nodes=true file="${PGN:-results/$(date +%Y%m%d-%H%M%S)-${NAME_A:-A}-${NAME_B:-B}.pgn}" "$@"
