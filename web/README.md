# The Hemorook web build

The engine compiled to WebAssembly, wrapped in TypeScript and a Web Worker. Only the engine build,
the client and their tests live here; the site around them is not part of this repository.

| Path | What it is |
|---|---|
| `wasm/web.blood` | The exports: position, state, search, perft. Built with a copy of `../src`. |
| `client/` | Board, worker and engine wrapper in TypeScript, plus the styles. |
| `test/` | Tests, a python-chess referee and the preview server. |

Needs Blood 0.0.25, `wasm-ld` (`brew install lld`; Ubuntu: the `lld` package, or set
`BLOOD_WASM_LD`) and Bun.

    ./build.sh                # wasm and client, into build/site
    ./build.sh --client       # client only, keeps the wasm
    bun run dev               # http://127.0.0.1:8123
    bun run format            # Biome
    bun run lint              # Biome and tsc
    NATIVE=../build/hemorook bun test
    ../train/.venv/bin/python test/check_games.py build/games.jsonl

`NATIVE` must come from the same sources and network: the tests compare node counts. Rebuild whenever
`../src` or the network changes.
