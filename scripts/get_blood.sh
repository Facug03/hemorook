#!/usr/bin/env bash
# Downloads the pinned Blood toolchain, checks it against the SHA-256 pinned here and unpacks it into $1.
set -euo pipefail
VER=0.0.25; DEST="${1:?usage: get_blood.sh DIR}"
case "$(uname -sm)" in
  "Darwin arm64") HOST=macos-arm64 SUM=d480f13c805a11a829297fd5dcc9cb0cef71fbcbbacae87725dd3edaabdbe566;;
  "Linux x86_64") HOST=linux-x86_64 SUM=0c5e90877eda2a174500dbe02f37b35b0c5e771a7e60919b3eb42cb517fd7e84;;
  "Linux aarch64") HOST=linux-arm64 SUM=68a0dd09f4386ee8a39c4120857e015fc94afa1830ca98341bb7a0fb294b2249;;
  *) echo "no Blood release for $(uname -sm)" >&2; exit 1;;
esac
A="blood-$VER-$HOST.tar.gz"; URL="https://github.com/anomalyco/blood/releases/download/v$VER"
mkdir -p "$DEST"; cd "$DEST"
curl -fsSL --retry 3 -O "$URL/$A"
echo "$SUM  $A" > sum
if command -v sha256sum >/dev/null; then sha256sum -c sum; else shasum -a 256 -c sum; fi
tar -xzf "$A"; rm "$A" sum
./blood --version
