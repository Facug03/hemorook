# Contributing

People and agents follow the same rule: **a change makes Hemorook stronger only once it has won a match against
the version before it.** Everything else here follows from that.

## Set up

Follow [Draw first blood](README.md#draw-first-blood) in the README, then fetch the match runner and the openings:

```sh
scripts/get_tools.sh
```

| System | |
|---|---|
| Mac with Apple silicon | Works |
| Linux, x86-64 with AVX2 and BMI2 | Works |
| Windows | Use [WSL 2](https://learn.microsoft.com/windows/wsl/install) with Ubuntu 24.04 and follow the Linux steps. We have not tested it. Blood for Windows is experimental, and our scripts need Bash |

## Make a change

1. **Pick one idea.** Look in the [decision log](log/) first: it also lists what failed. To retry a failed idea, say
   what is different this time.
2. **Branch from the latest `main`**, or from a fork. Keep to one idea per pull request.
3. **Build the version you started from** before editing: it is the opponent.

   ```sh
   blood build --opt 3 --lto thin -o build/old
   ```

4. **Make the change**, then build it and run the checks:

   ```sh
   blood build --opt 3 --lto thin -o build/new
   blood test --release
   scripts/lint.sh          # also needs shellcheck, actionlint and ruff
   build/new bench
   ```

5. **Prove it**, as the next section explains.
6. **Write it down**: add an entry to `log/`, in the shape of the others, whether the idea worked or not.
7. **Open a pull request.** GitHub runs the checks again.

[AGENTS.md](AGENTS.md) has the details, including the line to add to commits made with AI help.

## Prove it

| The change | The proof |
|---|---|
| Cleanup | `bench` prints the same node count as `scripts/bench.expected` |
| Speed | The same node count, and more nodes per second over several runs of each version, taken in turns |
| A bug | A test that failed before and passes now. If the node count changes, a match as well |
| How it plays | It wins a match. Update `scripts/bench.expected` |
| A new network | It wins a match. A lower training error is not enough |
| A simplification | A match that shows it loses nothing: `scripts/sprt.sh build/new build/old -10 0` |

### Run a match

```sh
ID=my-idea AREA=search IDEA="What changed, in one line" TC=10+0.1 HASH=32 \
  NAME_A=new NAME_B=old scripts/sprt.sh build/new build/old
```

`ID` must be new, and `AREA` is `search`, `evaluation`, `speed`, `testing`, `tooling` or `site`. Each opening is played twice, with
colours reversed. The match stops by itself once the answer is clear, often after thousands of games, and records the
result in `provenance/experiments.jsonl`. Commit that line and cite its `ID` as `evidence` in your log entry.

- Leave the computer alone while it plays. Five games run at once; set `CONCURRENCY` below your number of cores.
- Do not stop early because it is winning, and do not run it again until it does.
- If you cannot run a match, open the pull request anyway and say so.

These are not proof: beating one opponent, a few dozen games, a deeper search, or a move that Stockfish likes. They
are good reasons to try an idea.

## Ground rules

- Take ideas from other engines, not their code or their networks. Hemorook is [MIT](LICENSE), and many engines have
  licences that would not fit.
- The bot plays with its own engine only: no opening book and no endgame tables.
- Never commit tokens, personal data or training data.
