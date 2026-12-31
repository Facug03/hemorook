<p align="center"><a href="https://hemorook.com"><img src="assets/banner.svg" alt="Hemorook, a chess engine written in Blood" width="100%"></a></p>

<p align="center">
  <a href="https://hemorook.com"><b>Play it in your browser</b></a> ·
  <a href="https://hemorook.com/log">Decision log</a> ·
  <a href="https://blood-lang.org/">The Blood language</a>
</p>

[![ci](https://github.com/Facug03/hemorook/actions/workflows/ci.yml/badge.svg)](https://github.com/Facug03/hemorook/actions/workflows/ci.yml)

**Hemorook** is a chess engine written from scratch in [Blood](https://blood-lang.org/), with a neural network trained
by its own trainer, also in Blood. It speaks UCI, so it runs in any chess program, and it plays on Lichess as
[Hemorook](https://lichess.org/@/Hemorook).

> [!NOTE]
> Its Lichess blitz rating was 2748 on 30 December 2026, after 155 games, most of them against other bots. Its strength is
> also measured against Stockfish 19, with the opponent, the time control and the margin of error on
> [hemorook.com](https://hemorook.com/strength). Those levels are Stockfish's own scale, not Lichess's.

## Draw first blood

You need Blood 0.0.25 on Apple silicon or x86-64 Linux with AVX2 and BMI2. The script downloads that exact version and
checks its hash. Building also needs Clang 16 or newer: `xcode-select --install` on a Mac, `sudo apt install clang lld`
on Ubuntu 24.04 or newer.

```sh
git clone https://github.com/Facug03/hemorook && cd hemorook
scripts/get_blood.sh ~/blood-0.0.25 && export PATH=~/blood-0.0.25:$PATH
blood build --opt 3 --lto thin -o build/hemorook
build/hemorook bench             # the first number must match scripts/bench.expected
```

Then add `build/hemorook` as a UCI engine in Cute Chess, En Croissant, Banksia or any other chess program.

| Option | Default | |
|---|--:|---|
| `Hash` | 16 | Memory for the transposition table, in MB |
| `Threads` | 1 | Search threads |
| `Move Overhead` | 10 | Milliseconds each move loses on its way to the server or the interface |
| `Ponder` | false | Think on the opponent's time |

`DevOff` switches search techniques off one by one. It exists for testing.

## Anatomy

| | Part | What it does |
|---|---|---|
| **Bones** | `bitboard` `position` `movegen` | Magic bitboards and legal move generation, checked against known move counts |
| **Heart** | `search` `see` | Principal variation search with iterative deepening, pruning, reductions and extensions |
| **Blood** | `nnue` `net_data` | A (768 → 1024) × 2 → 1 network with 8 output buckets, mirrored by the king, updated move by move |
| **Memory** | `tt` | A transposition table shared by every thread (Lazy SMP) |
| **Voice** | `uci` | The UCI protocol and the clock |
| **Marrow** | `prep` `selfplay` `mix` `train` | Turns Lichess evaluations and games against itself into training data, and data into a network |

## What earns its blood

Each technique was switched off and the engine played against itself. The test stops when the evidence is clear. The first
six matches were on the clock, at 3 seconds plus 0.03 per move, before the search was tuned. The others gave each side
20,000 positions a move, with the network of version 0.4.0.

| Technique | Elo gained | Games | Verdict |
|---|--:|--:|---|
| Late move reductions | +195 ± 39 | 210 | Kept |
| Singular extensions | +94 ± 28 | 322 | Kept |
| Reverse futility pruning | +81 ± 26 | 358 | Kept |
| Late move pruning | +56 ± 20 | 438 | Kept |
| Null move pruning | +55 ± 21 | 472 | Kept |
| Exchange pruning | +44 ± 19 | 622 | Kept |
| Continuation history | +39 ± 18 | 702 | Kept |
| Futility pruning | +32 ± 16 | 874 | Kept |
| Correction history | +27 ± 14 | 1,056 | Kept |
| Capture history | +4 ± 7 | 5,000 | Not settled |
| History pruning | +3 ± 6 | 5,000 | Not settled |
| Internal iterative reductions | +2 ± 7 | 5,000 | Not settled |
| Probcut | 0 ± 7 | 5,000 | Not settled |
| Razoring | -3 ± 8 | 3,558 | No gain |

Razoring and probcut stay because the engine without both came out no better on the clock: -4 ± 5 in 4,998 games.

These are gains against itself, not a rating, and they do not add up: the techniques overlap. Every match is recorded
in [`provenance/experiments.jsonl`](provenance/experiments.jsonl). The [decision log](https://hemorook.com/log) tells
the rest, including what failed.

## Who drew it up

An AI model wrote the code, directed by a person. Every commit names the model and the tool that ran it, and
`scripts/provenance.py report` adds up tokens, tool calls and hours. [The site](https://hemorook.com) shows the same
figures.

## Work on it

[`AGENTS.md`](AGENTS.md) has the working loop, for people and models alike. In short:

```sh
blood test --release            # move counts, position keys, exchanges, network, search
scripts/lint.sh                 # every static check
scripts/get_tools.sh            # match runner and opening book (Apple silicon, Linux x86-64)
scripts/sprt.sh NEW OLD         # does the change gain strength?
```

### Train the network

The full data set is 20 downloads that become 8 GB of positions. One is enough to try it. On Ubuntu, install
`python3-venv` first.

```sh
blood build hemorook.prep.main --opt 3 --lto thin -o build/prep
blood build hemorook.train.main --opt 3 --lto thin -o build/train
python3 -m venv train/.venv && train/.venv/bin/pip install numpy pyarrow
train/.venv/bin/python train/fetch.py 0 19                  # first and last download
cat train/data/evals_*.bin > train/data/all.bin
build/train train/data/all.bin nets/new.net 1024 600000 0.001 1 8   # units, steps, rate, king zones, threads
python3 scripts/embed.py nets/new.net                       # then build the engine again
```

On Linux, [`train/gpu`](train/gpu/src/main.blood) does the same on a graphics card, nine times faster on ours. It needs only the driver:

```sh
cd train/gpu && blood build --opt 3 -o ../../build/train-gpu && cd ../..
build/train-gpu train/data/all.bin nets/new.net 1024 600000 0.001 32   # the last number splits each batch
```

The current network also learned from the engine's own games. To add some, before training:

```sh
blood build hemorook.selfplay.main --opt 3 --lto thin -o build/selfplay
blood build hemorook.mix.main --opt 3 --lto thin -o build/mix
build/selfplay 1 5000 60 > train/data/self.bin              # seed, positions a move, minutes; one core
build/mix 262144 train/data/all.bin train/data/self.bin > train/data/mixed.bin   # keeps that many for validation
```

- [`CONTRIBUTING.md`](CONTRIBUTING.md) explains how to change the engine and prove that the change helps.
- [`deploy/`](deploy/README.md) runs the bot on Lichess from any Ubuntu server.
- [`web/`](web/README.md) is the site: the same engine, compiled to WebAssembly.

## Credits

- [Blood](https://blood-lang.org/), the language. Hemorook is an independent project, not affiliated with its makers.
- [Lichess](https://database.lichess.org/#evals), for the open database of evaluated positions. Those evaluations were
  made by [Stockfish](https://stockfishchess.org/), and the network learned from them.
- [fastchess](https://github.com/Disservin/fastchess) and the Stockfish opening books, for the test matches.
- The [Chess Programming Wiki](https://www.chessprogramming.org/), where most of these ideas are written down.

Licence: modifications and additions in novelty-engine are licensed under [Apache-2.0](LICENSE). The original Hemorook code remains under the [MIT licence](LICENSE-MIT); see [NOTICE](NOTICE).
