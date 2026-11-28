#!/usr/bin/env bash
# Require shared documentation updates when source code changes are staged.
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."

if ! git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  echo "No Git repository found; skipping documentation check."
  exit 0
fi

staged="$(git diff --cached --name-only --diff-filter=ACMR)"
if [ -z "$staged" ]; then
  exit 0
fi

code_change="$(printf '%s\n' "$staged" | grep -E '(^src/|^lib/|^test/|^tests/|^__tests__/|\.(js|jsx|mjs|cjs|ts|tsx|dart|css|scss|html|prisma|sql|py|go|rs|java|kt)$)' || true)"
if [ -z "$code_change" ]; then
  exit 0
fi

missing=0
for required in TASK.md CHANGELOG.md; do
  if ! printf '%s\n' "$staged" | grep -Fxq "$required"; then
    echo "Documentation check failed: code changed but $required was not updated." >&2
    missing=1
  fi
done

if printf '%s\n' "$code_change" | grep -qE '^src/|^lib/'; then
  if ! printf '%s\n' "$staged" | grep -q '^docs/team/'; then
    echo "Documentation check failed: source changed but docs/team/ was not updated." >&2
    missing=1
  fi
fi

if [ "$missing" -ne 0 ]; then
  echo "Update the shared docs (and local agent-context notes) before committing." >&2
  exit 1
fi

echo "Documentation check passed."
