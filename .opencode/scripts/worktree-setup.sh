#!/usr/bin/env bash
set -euo pipefail

worktree="${OPENCODE_WORKTREE_PATH:-$(pwd)}"
if [[ -n "${OPENCODE_WORKTREE_BASE:-}" ]]; then
  base="$OPENCODE_WORKTREE_BASE"
else
  base="$(git -C "$worktree" rev-parse --show-toplevel)"
fi

cd "$worktree"

# Copy local-only configuration files from the canonical checkout.
# Never overwrite files that already exist in the worktree.
for file in backend-ts/.env backend-ts/ormconfig.json web/frontend/config.json; do
  if [[ ! -e "$file" && -e "$base/$file" ]]; then
    mkdir -p "$(dirname "$file")"
    cp "$base/$file" "$file"
  fi
done

pnpm install --frozen-lockfile
