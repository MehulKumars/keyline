#!/usr/bin/env bash
# The one check, about three minutes. `pnpm check`, the push guard and GitHub all run exactly this.
set -euo pipefail
cd "$(dirname "$0")/.."
# Lint the workflows and shell scripts where the tools are installed.
if command -v actionlint >/dev/null; then actionlint; fi
if command -v shellcheck >/dev/null; then shellcheck scripts/check.sh .githooks/pre-push; fi
pnpm install --frozen-lockfile
pnpm generate

# Generated files must be part of the change, also ones that are new.
stale=$(git status --porcelain)
if [[ -n "${CI:-}${CHECK_PUSH:-}" && -n "$stale" ]]; then
  git --no-pager diff --stat
  echo "$stale"
  echo "These generated files are out of date. They have just been made again: commit them." >&2
  exit 1
fi

pnpm lint
pnpm check-design registry apps/docs/src apps/baton/src
pnpm typecheck
pnpm test
pnpm exec vite build apps/docs
pnpm exec vite build apps/baton
