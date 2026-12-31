#!/usr/bin/env bash
# Sync Novelty Engine with upstream hemorook via a selective merge.
#
# STRIP_LIST is the set of upstream paths Novelty Engine never takes: the
# upstream website and its deployment/provenance tooling that were removed in
# "Strip upstream site from web/". Every sync re-deletes them so upstream
# changes to those files never land here. When upstream adds a new top-level
# (or web/) folder we do not want, add its path here (directories work as
# prefixes) and re-run the sync.
set -euo pipefail

UPSTREAM_URL="https://github.com/Facug03/hemorook.git"
STRIP_LIST=(
  web/card
  web/deploy
  web/gen
  web/page
  web/www
  web/wrangler.jsonc
  web/client/card.png
  web/client/icon.png
  web/client/strength.ts
  web/test/games.test.ts
)

DRY_RUN=0
for arg in "$@"; do
  case "$arg" in
    --dry-run) DRY_RUN=1 ;;
    *) echo "usage: $0 [--dry-run]" >&2; exit 2 ;;
  esac
done

is_stripped() {
  local file="$1" path
  for path in "${STRIP_LIST[@]}"; do
    if [ "$file" = "$path" ] || [[ "$file" == "$path"/* ]]; then
      return 0
    fi
  done
  return 1
}

# Safety checks.
if ! git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  echo "error: not inside a git repository" >&2
  exit 1
fi
if ! git diff --quiet || ! git diff --cached --quiet || [ -n "$(git ls-files --others --exclude-standard)" ]; then
  echo "error: working tree is not clean; commit or stash changes first" >&2
  exit 1
fi
if git rev-parse -q --verify MERGE_HEAD >/dev/null 2>&1; then
  echo "error: a merge is already in progress; finish or abort it first" >&2
  exit 1
fi
CURRENT_BRANCH="$(git rev-parse --abbrev-ref HEAD)"
if [ "$CURRENT_BRANCH" != "main" ]; then
  echo "error: must be on main (currently on $CURRENT_BRANCH)" >&2
  exit 1
fi

if ! git remote get-url upstream >/dev/null 2>&1; then
  git remote add upstream "$UPSTREAM_URL"
fi
git fetch upstream

echo "Incoming upstream commits:"
if ! git log HEAD..upstream/main --oneline; then
  echo "error: could not read upstream/main" >&2
  exit 1
fi

echo
echo "Kept paths touched by this sync:"
CHANGED="$(git diff --name-only HEAD...upstream/main)"
while IFS= read -r file; do
  [ -n "$file" ] || continue
  if ! is_stripped "$file"; then
    echo "  $file"
  fi
done <<< "$CHANGED"

if [ "$DRY_RUN" -eq 1 ]; then
  echo
  echo "Dry run: no branch created, nothing merged."
  exit 0
fi

if [ -z "$CHANGED" ]; then
  echo
  echo "Already up to date with upstream/main; nothing to sync."
  exit 0
fi

BRANCH="sync/upstream-$(date +%Y-%m-%d)"
if git show-ref --verify --quiet "refs/heads/$BRANCH"; then
  echo "error: branch $BRANCH already exists; delete or rename it first" >&2
  exit 1
fi
git switch -c "$BRANCH"

if ! git merge --no-commit --no-ff upstream/main; then
  if ! git rev-parse -q --verify MERGE_HEAD >/dev/null 2>&1; then
    echo "error: merge failed before starting; resolve the problem and retry" >&2
    exit 1
  fi
fi

# Re-delete every strip path, including modify/delete conflicts caused by
# upstream changes to files Novelty Engine removed.
for path in "${STRIP_LIST[@]}"; do
  git rm -r -f --ignore-unmatch -- "$path" >/dev/null
done

CONFLICTS="$(git diff --name-only --diff-filter=U)"
if [ -n "$CONFLICTS" ]; then
  echo
  echo "Conflicts outside the strip list need a human:" >&2
  echo "$CONFLICTS" >&2
  echo "The merge is left in progress on $BRANCH. Resolve by hand, then commit." >&2
  exit 1
fi

git commit -m "Sync upstream, keep Novelty strip list"

echo
echo "Synced upstream into $BRANCH."
echo "Next steps:"
echo "  1. Push the branch: git push -u origin $BRANCH"
echo "  2. Open a pull request against main."
echo "  3. Let CI verify (blood test --release, perft, WASM build)."
echo "  4. Merge via the pull request only, never directly on main."
