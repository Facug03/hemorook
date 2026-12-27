#!/usr/bin/env bash
# Downloads the pinned Blood toolchain, checks its SHA-256 and unpacks it into $1.
set -euo pipefail
VER=0.0.25; DEST="${1:?usage: get_blood.sh DIR}"
case "$(uname -sm)" in
  "Darwin arm64") HOST=macos-arm64;; "Linux x86_64") HOST=linux-x86_64;; "Linux aarch64") HOST=linux-arm64;;
  *) echo "no Blood release for $(uname -sm)" >&2; exit 1;;
esac
A="blood-$VER-$HOST.tar.gz"; URL="https://github.com/anomalyco/blood/releases/download/v$VER"
mkdir -p "$DEST"; cd "$DEST"
curl -fsSL --retry 3 -O "$URL/$A" -O "$URL/SHA256SUMS.txt"
grep "  $A\$" SHA256SUMS.txt > sum
if command -v sha256sum >/dev/null; then sha256sum -c sum; else shasum -a 256 -c sum; fi
tar -xzf "$A"; rm "$A"
./blood --version
