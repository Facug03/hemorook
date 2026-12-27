#!/usr/bin/env bash
# Redraws client/card.png (link preview, 1200x630) and client/icon.png (180x180) from card.html with headless Chrome.
# Run it after build.sh, whose fonts and styles it uses, and commit the result.
set -euo pipefail
cd "$(dirname "$0")"
chrome="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
for shot in card:1200,630 icon:180,180; do
  "$chrome" --headless --hide-scrollbars --force-device-scale-factor=1 --virtual-time-budget=2000 \
    --window-size="${shot#*:}" --screenshot="$PWD/../client/${shot%%:*}.png" "file://$PWD/card.html#${shot%%:*}"
done
