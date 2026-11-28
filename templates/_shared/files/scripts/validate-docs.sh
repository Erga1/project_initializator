#!/usr/bin/env bash
# Validate required documentation files, headings, structure, and relative links.
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."

errors=0

require_file() {
  if [ ! -f "$1" ]; then
    echo "Missing required documentation file: $1" >&2
    errors=$((errors + 1))
  fi
}

require_heading() {
  if [ -f "$1" ] && ! grep -Fq "$2" "$1"; then
    echo "Missing heading '$2' in $1" >&2
    errors=$((errors + 1))
  fi
}

for file in \
  AGENTS.md CLAUDE.md GEMINI.md .cursorrules TASK.md CHANGELOG.md docs/README.md \
  docs/team/project/architecture.md docs/team/conventions/git-and-commits.md \
  docs/team/decisions/0000-template.md docs/team/decisions/0001-repository-standards.md \
  docs/team/modules/README.md docs/team/runbooks/README.md docs/team/solutions/_template.md \
  docs/team/workflows/feature.md docs/team/templates/session-handoff.md \
  docs/local/README.md docs/local/.gitkeep docs/local/notes.md \
  docs/local/agent-context/README.md docs/local/agent-context/current-state.md \
  docs/local/agent-context/sessions/_template.md; do
  require_file "$file"
done

require_heading TASK.md '## Active Sprint / Current Tasks'
require_heading TASK.md '## Backlog'
require_heading TASK.md '## Blocked / Needs Review'
require_heading TASK.md '## Completed Tasks'
require_heading CHANGELOG.md '## [Unreleased]'
for section in Added Changed Deprecated Removed Fixed Security; do
  require_heading CHANGELOG.md "### $section"
done

if [ -f .gitignore ]; then
  grep -q '^\.DS_Store$' .gitignore || { echo "Missing .DS_Store ignore rule" >&2; errors=$((errors + 1)); }
  grep -q '^docs/local/\*$' .gitignore || { echo "Missing docs/local/* ignore rule" >&2; errors=$((errors + 1)); }
fi

# Check relative Markdown links in tracked docs and root entry points.
files="$(find docs -type f -name '*.md' -print 2>/dev/null)"
files="$files
$(find .github -maxdepth 2 -type f -name '*.md' -print 2>/dev/null)"
files="$files
$(find . -maxdepth 1 -type f -name '*.md' -print)"

while IFS= read -r file; do
  [ -n "$file" ] || continue
  while IFS= read -r link; do
    [ -n "$link" ] || continue
    case "$link" in
      http://*|https://*|mailto:*|'#'*) continue ;;
    esac
    target="${link%%#*}"
    target="${target%% *}"
    [ -n "$target" ] || continue
    if [ ! -e "$(dirname "$file")/$target" ]; then
      echo "Broken relative link in $file: $link" >&2
      errors=$((errors + 1))
    fi
  done < <(grep -oE '\]\([^)]+\)' "$file" | sed -E 's/^\]\(//; s/\)$//')
done <<< "$files"

if [ "$errors" -ne 0 ]; then
  echo "Documentation validation failed with $errors error(s)." >&2
  exit 1
fi

echo "Documentation validation passed."
