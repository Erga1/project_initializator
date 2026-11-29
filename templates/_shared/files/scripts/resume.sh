#!/bin/sh
# One-command orientation when returning to a branch (humans and AI agents).
set -eu

cd "$(dirname "$0")/.."

structure=deep
if [ -f scripts/structure.env ]; then
  . ./scripts/structure.env
  structure="${PROJECT_STRUCTURE:-$structure}"
fi

if ! git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  echo "No Git repository found. Run scripts/resume.sh from a project checkout." >&2
  exit 1
fi

echo "== Branch =="
branch="$(git symbolic-ref --quiet --short HEAD 2>/dev/null || true)"
if [ -n "$branch" ]; then
  printf '%s\n' "$branch"
else
  echo "detached HEAD (no commits yet)"
fi

echo
echo "== Working tree status =="
status="$(git status --porcelain)"
if [ -n "$status" ]; then
  printf '%s\n' "$status"
else
  echo "clean"
fi

echo
echo "== Last 10 commits =="
git log -10 --oneline --decorate 2>/dev/null || echo "No commits yet."

echo
echo "== Diff vs main =="
base=''
if git show-ref --verify --quiet refs/remotes/origin/main; then
  base='main'
elif git show-ref --verify --quiet refs/heads/main; then
  base='main'
fi
if [ -n "$base" ]; then
  git diff --stat "$base"...HEAD 2>/dev/null ||
    git diff --stat "$base" HEAD 2>/dev/null ||
    echo "No comparable main history found."
else
  echo "No local main branch found."
fi

echo
echo "== Recently modified docs (last 7 days) =="
recent_docs="$(find docs -type f -name '*.md' -mtime -7 -print 2>/dev/null | sort | head -20 || true)"
if [ -n "$recent_docs" ]; then
  printf '%s\n' "$recent_docs"
else
  echo "none"
fi

echo
echo "== Active local session handoffs =="
handoffs="$(find docs/local/agent-context/sessions -type f ! -name '_template.md' -print 2>/dev/null | sort || true)"
if [ -n "$handoffs" ]; then
  printf '%s\n' "$handoffs"
else
  echo "none (start from docs/local/agent-context/sessions/_template.md)"
fi

echo
if [ "$structure" = deep ]; then
  echo "Next: read TASK.md, the handoff above, and docs/team/workflows/resume.md."
else
  echo "Next: read TASK.md, the handoff above, and AGENTS.md."
fi
