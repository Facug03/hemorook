#!/usr/bin/env bash
# Fetches the match runner and the opening book into .tools/, checked against pinned hashes.
set -euo pipefail
cd "$(dirname "$0")/.."; mkdir -p .tools; cd .tools
fetch() { curl -fsSL --retry 3 -o "$1" "$2"; echo "$3  $1" | shasum -a 256 -c -; }
[ "$(uname -sm)" = "Darwin arm64" ] || { echo "only the macOS arm64 build of fastchess is pinned here" >&2; exit 1; }
fetch fastchess.tar https://github.com/Disservin/fastchess/releases/download/v1.8.3-alpha/fastchess-mac-arm64.tar f7a812354d5c5944c0c8070c6fc492077589f98560412a977bb077cee4f441d8
fetch book.zip https://github.com/official-stockfish/books/raw/master/8moves_v3.pgn.zip 7e1e9dd118b4bb97d8a8b5b8a790c86e21f8509d59a27d2883767d94477be02e
tar -xf fastchess.tar; unzip -oq book.zip; rm fastchess.tar book.zip
find . -name 'fastchess*' -type f -perm -u+x -exec mv {} fastchess \; 2>/dev/null || true
./fastchess --version
