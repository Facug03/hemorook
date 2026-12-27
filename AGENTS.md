# AGENTS.md

Hemorook is a UCI chess engine in [Blood](https://blood-lang.org/), pinned to the version in `package.blood`.
Read `blood guide language` and `blood guide traps` before editing `.blood` files: the language is pre-alpha
and changes between releases.

## Loop

    scripts/get_blood.sh DIR                              # pinned, checksummed toolchain; add DIR to PATH
    blood test --release                                  # perft, keys, SEE, NNUE equivalence
    scripts/lint.sh                                       # blood check + lint, shellcheck, actionlint, ruff
    blood build --opt 3 --lto thin -o build/hemorook
    build/hemorook bench                                  # node count = fingerprint of the search

- A change that should not alter play must keep the `bench` node count. One that does must update
  `scripts/bench.expected` and pass `scripts/sprt.sh NEW OLD`. No strength claim without a match.
- After touching threads or the table, run a search under `blood build --tsan`.
- `src/net_data.blood` is generated: `scripts/embed.py nets/NAME.net`.
- Blood has no formatter yet. Match the surrounding code; `scripts/lint.sh` checks the basics.

## Provenance: which model, in which harness

Every commit made with AI help carries one trailer naming the harness, its version and the model:

    Assisted-by: Claude Code/2.1.358 [claude-opus-5-6] (Anthropic)

Human commits carry none. `git log --grep='claude-opus-5-6'` filters by model. The form extends the one in
[fukuma-mizushi](https://github.com/Facug03/fukuma-mizushi), so both histories read the same way.

Trailers say who; `scripts/provenance.py` says how much and how well:

- `session TRANSCRIPT` stores the totals of a Claude Code session: model, harness version, effort, tokens, tool
  calls and failures, human prompts, active hours. Read from the transcript, never typed by hand. No prompt,
  path or output is copied.
- `gauntlet NAME ENGINE` plays any UCI engine against fixed Stockfish levels, so engines from different models,
  harnesses or people share one ruler. Keep the machine idle, and compare rows only at the same TC.
- `report` prints it all, with the website counted apart from the engine.

It is one engine per builder, not a controlled experiment: prompts, human help, language and budget differ too.

## Website

`web/` is the landing page: the engine as WebAssembly, a page generated in Blood from `provenance/`, and a small
TypeScript client (bun, Biome). After changing `src/` or the network run `web/build.sh`; after changing only
`provenance/`, `web/build.sh --page`. See `web/README.md`.
