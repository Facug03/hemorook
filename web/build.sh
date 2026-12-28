#!/usr/bin/env bash
# Builds the whole site into web/build/site. Needs blood 0.0.25, wasm-ld (brew install lld) and bun.
#   build.sh          everything
#   build.sh --page   reuse the wasm already built
set -euo pipefail
cd "$(dirname "$0")"
export PATH="$HOME/.blood/bin:$PATH"
[ "${1:-}" = --page ] && [ -f build/site/hemorook.wasm ] || ./build-wasm.sh
[ -d node_modules ] || bun install --frozen-lockfile
mkdir -p build/site/fonts build/site/games
rm -f build/site/games/*.json
cp ../provenance/games/*.json build/site/games/
rm -f build/site/*.js
bun build client/app.ts client/strength.ts client/worker.ts --outdir build/site --target browser --minify
cp client/style.css client/favicon.svg client/icon.png client/card.png page/_headers build/site/
cp node_modules/@fontsource-variable/sometype-mono/files/sometype-mono-latin-wght-normal.woff2 build/site/fonts/sometype-mono.woff2
cp node_modules/@fontsource/big-shoulders-display/files/big-shoulders-display-latin-900-normal.woff2 build/site/fonts/big-shoulders.woff2
cp node_modules/@fontsource-variable/sometype-mono/LICENSE build/site/fonts/OFL-sometype-mono.txt
cp node_modules/@fontsource/big-shoulders-display/LICENSE build/site/fonts/OFL-big-shoulders.txt
(cd gen && blood build --opt 1 -o ../build/site-gen)
git log --date=short --format='%h%x09%ad%x09%s%x09%(trailers:key=Assisted-by,valueonly,separator=%x2C)' > build/commits.tsv
home_date=$(git log -1 --date=short --format=%ad -- page/index.html ../provenance/sessions.jsonl ../provenance/results.jsonl ../log)
strength_date=$(git log -1 --date=short --format=%ad -- page/strength.html ../provenance/results.jsonl ../provenance/games)
build/site-gen page ../provenance "${REPO_URL:-https://github.com/Facug03/hemorook}" "${SITE_URL:-https://hemorook.com}" "$home_date" "${strength_date:-$home_date}" build/site build/commits.tsv ../log/areas.md ../log/0*.md
find build/site -type f -exec chmod 644 {} +
du -sh build/site
