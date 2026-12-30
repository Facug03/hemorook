#!/usr/bin/env bash
# Fetches the match runner and the opening books into .tools/, checked against pinned hashes.
set -euo pipefail
cd "$(dirname "$0")/.."; mkdir -p .tools; cd .tools
case "$(uname -sm)" in
  "Darwin arm64") HOST=mac-arm64 SUM=f7a812354d5c5944c0c8070c6fc492077589f98560412a977bb077cee4f441d8;;
  "Linux x86_64") HOST=linux-x86-64 SUM=7ab4879eda78de88f210d87c04c65f9ea274d20e18d4f1745c6a3ddd8ef35d7e;;
  *) echo "no fastchess build is pinned here for $(uname -sm)" >&2; exit 1;;
esac
if command -v sha256sum >/dev/null; then check() { sha256sum -c -; }; else check() { shasum -a 256 -c -; }; fi
fetch() { curl -fsSL --retry 3 -o "$1" "$2"; echo "$3  $1" | check; }
fetch fastchess.tar "https://github.com/Disservin/fastchess/releases/download/v1.8.3-alpha/fastchess-$HOST.tar" "$SUM"
fetch book.zip https://github.com/official-stockfish/books/raw/master/8moves_v3.pgn.zip 7e1e9dd118b4bb97d8a8b5b8a790c86e21f8509d59a27d2883767d94477be02e
fetch uneven.zip https://github.com/official-stockfish/books/raw/master/UHO_4060_v4.epd.zip a97424c5b98b42f8c27ff450f0681ad11696148548c975752350e98417ead11d
tar -xf fastchess.tar; unzip -oq book.zip; unzip -oq uneven.zip; rm fastchess.tar book.zip uneven.zip
find . -name 'fastchess*' -type f -perm -u+x -exec mv {} fastchess \; 2>/dev/null || true
./fastchess --version
