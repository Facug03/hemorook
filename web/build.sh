#!/usr/bin/env bash
# Builds the wasm engine and web client into build/site.
# Needs blood 0.0.25, wasm-ld (brew install lld) and bun.
#   build.sh          build wasm and client
#   build.sh --client reuse the wasm already built
set -euo pipefail
cd "$(dirname "$0")"
export PATH="$HOME/.blood/bin:$PATH"
[ "${1:-}" = --client ] && [ -f build/site/hemorook.wasm ] || ./build-wasm.sh
[ -d node_modules ] || bun install --frozen-lockfile
mkdir -p build/site/fonts
rm -f build/site/*.js
bun build client/app.ts client/worker.ts --outdir build/site --target browser --minify
cp client/style.css client/favicon.svg build/site/
cp node_modules/@fontsource-variable/sometype-mono/files/sometype-mono-latin-wght-normal.woff2 build/site/fonts/sometype-mono.woff2
cp node_modules/@fontsource/big-shoulders-display/files/big-shoulders-display-latin-900-normal.woff2 build/site/fonts/big-shoulders.woff2
cp node_modules/@fontsource-variable/sometype-mono/LICENSE build/site/fonts/OFL-sometype-mono.txt
cp node_modules/@fontsource/big-shoulders-display/LICENSE build/site/fonts/OFL-big-shoulders.txt
find build/site -type f -exec chmod 644 {} +
du -sh build/site
