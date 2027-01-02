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
- Before a release, play the new version against the last one with the usual clock and with a slower one
  (`TC=30+0.3`), since some changes only help in fast games. A repair release needs only a match for the repair.
- Every second larger release (0.6.0, 0.8.0), also play Carp, pawnocchio and Velvet, 1,000 games each, and compare
  with the last version that did. One release alone gains too little to see there. It can run after the release,
  when the machine is free. Those matches show where we stand. Only a new version against the one before it
  decides whether a change stays.
- After touching threads or the table, run a search under `blood build --tsan`.
- `src/net_data.blood` is generated: `scripts/embed.py nets/NAME.net`. Files up to
  `v17` have 16-bit weights and only load in the engine of their time.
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
- `gauntlet NAME ENGINE` plays any UCI engine against fixed Stockfish opponents, so engines from different models,
  harnesses or people share one ruler. Keep the machine idle, and compare rows only at the same TC.
- `rival NAME LOG...` adds up the games of one version against another engine, such as Carp, for the strength page.
- `scripts/games.py SHA256` then picks that version's games for the site's strength page. See `web/README.md`.
- `report` prints it all, with the website counted apart from the engine.

It is one engine per builder, not a controlled experiment: prompts, human help, language and budget differ too.

## Decision log

Every change to strength, speed or method gets an entry in `log/NNNN-slug.md` in the same commit, also when the idea
is dropped: a failed idea on record is one nobody tries twice. Copy the shape of an existing entry. An open idea is
an entry with `status: open`; close it by editing it. Never type a strength figure: record the match with
`scripts/provenance.py experiment LOG id=... area=... idea=...` and cite its id in `evidence`. A match on a busy
machine is recorded with `void="why"`. `scripts/sprt.sh` records on its own when ID, AREA and IDEA are set.

`log/areas.md` says where each area stands. "Ceiling suspected" takes at least three different ideas in a row
without a gain in `scripts/sprt.sh`; inconclusive and void tests do not count, and the site build checks it. It is a
suspicion: look again after a new network, a speedup or a change of time control. Read the open entries and this
file before choosing what to work on.

## Website

`web/` is the landing page: the engine as WebAssembly, pages generated in Blood from `provenance/` and `log/`, and a small
TypeScript client (bun, Biome). After changing `src/` or the network run `web/build.sh`; after changing only
`provenance/` or `log/`, `web/build.sh --page`. See `web/README.md`.
