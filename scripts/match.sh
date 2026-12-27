#!/usr/bin/env bash
# Usage: scripts/match.sh ENGINE_A ENGINE_B [ROUNDS] [extra cutechess-cli arguments]
# Plays paired openings, colours reversed. TC and CONCURRENCY come from the environment.
set -euo pipefail
A="$1"; B="$2"; ROUNDS="${3:-100}"; shift $(( $# < 3 ? $# : 3 ))
CUTE="${CUTECHESS:-$(command -v cutechess-cli || echo "$HOME/Projects/cutechess/build/cutechess-cli")}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
mkdir -p "$ROOT/results"
# shellcheck disable=SC2086  # OPT_A and OPT_B hold several arguments
exec "$CUTE" \
  -engine name="${NAME_A:-A}" cmd="$A" ${OPT_A:-} \
  -engine name="${NAME_B:-B}" cmd="$B" ${OPT_B:-} \
  -each proto=uci tc="${TC:-5+0.05}" timemargin=50 \
  -openings file="$ROOT/scripts/openings.epd" format=epd order=random -repeat -games 2 \
  -rounds "$ROUNDS" -concurrency "${CONCURRENCY:-4}" -recover -ratinginterval 100 \
  -draw movenumber=40 movecount=8 score=10 -resign movecount=4 score=700 \
  -pgnout "$ROOT/results/$(date +%Y%m%d-%H%M%S)-${NAME_A:-A}-${NAME_B:-B}.pgn" "$@"
