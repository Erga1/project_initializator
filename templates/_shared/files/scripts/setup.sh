#!/usr/bin/env bash
# One-time repository setup: activate the checked-in Git hooks.
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."

if ! git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  echo "No Git repository found; skipping hook setup."
  exit 0
fi

if command -v node >/dev/null 2>&1; then
  node scripts/setup-hooks.cjs
else
  echo "Node.js not found; setting core.hooksPath directly."
  git config core.hooksPath .githooks
fi

echo "Git hooks are active (core.hooksPath=.githooks)."
