#!/usr/bin/env bash
# Every static check in one place; CI runs this too. Blood has no formatter yet, so for .blood
# files this enforces the .editorconfig basics and a line length.
set -euo pipefail
cd "$(dirname "$0")/.."
blood check
blood lint
# shellcheck disable=SC2046
if grep -nE '[[:space:]]+$|	' $(git ls-files 'src/*.blood'); then echo "trailing space or tab" >&2; exit 1; fi
if awk 'FILENAME != "src/net_data.blood" && length > 170 { print FILENAME ":" FNR ": " length " columns"; bad = 1 } END { exit !bad }' src/*.blood; then exit 1; fi
shellcheck scripts/*.sh deploy/*.sh
actionlint
ruff check
