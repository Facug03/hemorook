# Syncing with upstream hemorook

Novelty Engine is a fork of [Facug03/hemorook](https://github.com/Facug03/hemorook) with
the upstream website and its tooling removed. Upstream keeps committing, including to
files we deleted, so syncing must be deliberate.

## Never use GitHub's "Sync fork" button

That button merges upstream's entire history in one go, resurrecting every stripped path
(`web/page`, `web/gen`, `web/deploy`, `web/www`, `web/card`, the removed client files
and tests). The strip would be undone and the site would reappear in the repository.
Always sync with `scripts/sync-upstream.sh`.

## Cadence

Sync per upstream **release**, not per commit. Before running the script, read the
upstream release notes (and `CHANGELOG.md`) for engine-relevant changes.

If upstream ships a new NNUE net, `nets/` and the generated `src/net_data.blood` must
come together (regenerate with `scripts/embed.py nets/NAME.net`), and
`scripts/bench.expected` will change. Never half-sync those: a net without its embedded
data, or stale bench nodes, breaks the build or the tests.

## Procedure

1. Make sure `main` is clean and up to date, and you are on `main`.
2. Preview what a sync brings without changing anything:

       scripts/sync-upstream.sh --dry-run

3. Run the sync for real:

       scripts/sync-upstream.sh

   It creates `sync/upstream-YYYY-MM-DD` from `main`, merges `upstream/main` with
   `--no-commit`, re-deletes every strip path, and commits with both the upstream parent
   and the deletions recorded. It stops with a non-zero exit if conflicts remain outside
   the strip list, leaving the merge in progress for a human to resolve by hand. It never
   auto-resolves conflicts in kept files and never uses `-X ours`/`-X theirs`.

4. Run the checks on the branch, including `blood test --release`,
   `scripts/lint.sh`, the web build (`web/build.sh`), and compare
   `build/hemorook bench` against `scripts/bench.expected`.
5. Push the branch and open a pull request. Syncs land via branch + PR + CI
   (`blood test --release`, perft, WASM build), **never directly on main**.

## Extending the strip list

`STRIP_LIST` at the top of `scripts/sync-upstream.sh` holds the upstream paths Novelty
Engine never takes. Directory entries match the directory and everything below it;
file entries match only that file. When upstream adds a new folder or file we do not
want, add its path to `STRIP_LIST` in the same commit or a follow-up, then re-run the
sync or `git rm -r` the path on the sync branch before committing. Never edit the strip
list to exclude a path that is engine code (`src/`, `nets/`, `scripts/`, `web/wasm/`,
`web/client/` kept files, `web/test/` kept files); report it first.
