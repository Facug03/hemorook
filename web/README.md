# The Hemorook site

Two static pages: the board, and the decision log. The engine is compiled to WebAssembly and runs in a Web Worker, so the server only sends files.

| Path | What it is |
|---|---|
| `wasm/web.blood` | The exports: position, state, search, perft. Built with a copy of `../src`. |
| `gen/` | The page generator, in Blood. Fills the templates in `page/` from `../provenance/*.jsonl`, `../log/*.md` and git. |
| `page/` | Templates: both pages, the 404 page, `sitemap.xml`, `robots.txt` and `llms.txt`. |
| `client/` | Board, worker and engine wrapper in TypeScript, plus the styles. |
| `card/` | The link preview and the PNG icon. `card/render.sh` redraws both into `client/`. |
| `test/` | Tests, a python-chess referee and the preview server. |
| `deploy/` | Caddy configuration and steps. |

Needs Blood 0.0.25, `wasm-ld` (`brew install lld`; Ubuntu: the `lld` package, or set `BLOOD_WASM_LD`) and Bun.

    ./build.sh                # everything, into build/site
    ./build.sh --page         # page and client only, keeps the wasm
    bun run dev               # http://127.0.0.1:8123, same security headers as production
    bun run format            # Biome
    bun run lint              # Biome and tsc
    NATIVE=../build/hemorook bun test
    ../train/.venv/bin/python test/check_games.py build/games.jsonl
    (cd gen && blood test)

`NATIVE` must come from the same sources and network: the tests compare node counts. Rebuild without `--page`
whenever `../src` changes, and at least the page whenever `../provenance` does.

## Progress over time

`scripts/provenance.py gauntlet "hemorook X" BINARY` adds a row to `provenance/results.jsonl`. With two or more
rows whose name starts with `hemorook`, at the same time control and against the same Stockfish, the page draws a
rating per version. The rating is fitted to the games against the numbered levels, with a 95% interval that treats draws
as coin flips, so it is slightly wide. Run it once per release on an idle machine.
