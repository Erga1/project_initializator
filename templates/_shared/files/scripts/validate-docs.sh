#!/bin/sh
# Validate required documentation files, headings, structure, links, and CI gates.
set -eu

cd "$(dirname "$0")/.."

structure=deep
if [ -f scripts/structure.env ]; then
  . ./scripts/structure.env
  structure="${PROJECT_STRUCTURE:-$structure}"
fi

errors=0
main_gate_hits="${TMPDIR:-/tmp}/validate-docs-main.$$"
link_errors="${TMPDIR:-/tmp}/validate-docs-links.$$"
trap 'rm -f "$main_gate_hits" "$link_errors"' EXIT HUP INT TERM
: > "$main_gate_hits"
: > "$link_errors"

require_file() {
  if [ ! -f "$1" ]; then
    echo "Missing required documentation file: $1" >&2
    errors=$((errors + 1))
  fi
}

require_heading() {
  if [ -f "$1" ] && ! grep -Fq -e "$2" "$1"; then
    echo "Missing heading '$2' in $1" >&2
    errors=$((errors + 1))
  fi
}

for file in \
  AGENTS.md TASK.md CHANGELOG.md \
  LICENSE NOTICE CODE_OF_CONDUCT.md CONTRIBUTING.md SECURITY.md SUPPORT.md \
  .gitignore .github/CODEOWNERS .github/PULL_REQUEST_TEMPLATE.md \
  .github/ISSUE_TEMPLATE/bug_report.md .github/ISSUE_TEMPLATE/feature_request.md \
  .github/ISSUE_TEMPLATE/config.yml \
  .github/workflows/ci.yml .github/workflows/security.yml .github/workflows/release.yml \
  scripts/setup.sh scripts/resume.sh scripts/check-commit-msg.sh scripts/check-docs.sh \
  scripts/validate-docs.sh scripts/structure.env \
  docs/README.md \
  docs/local/README.md docs/local/.gitkeep docs/local/notes.md \
  docs/local/agent-context/README.md docs/local/agent-context/current-state.md \
  docs/local/agent-context/sessions/_template.md; do
  require_file "$file"
done

if [ "$structure" = deep ]; then
  for file in \
    CLAUDE.md GEMINI.md .cursorrules .github/copilot-instructions.md \
    docs/team/project/architecture.md docs/team/project/sla-and-nfrs.md \
    docs/team/conventions/git-and-commits.md docs/team/conventions/observability.md \
    docs/team/decisions/0000-template.md docs/team/decisions/0001-repository-standards.md \
    docs/team/decisions/0002-observability-and-security-baseline.md \
    docs/team/modules/README.md docs/team/modules/_template.md \
    docs/team/runbooks/README.md docs/team/runbooks/secret-rotation.md \
    docs/team/solutions/_template.md \
    docs/team/workflows/feature.md docs/team/workflows/resume.md docs/team/workflows/release.md \
    docs/team/templates/session-handoff.md; do
    require_file "$file"
  done
fi

require_heading TASK.md '## Active Sprint / Current Tasks'
require_heading TASK.md '## Backlog'
require_heading TASK.md '## Blocked / Needs Review'
require_heading TASK.md '## Completed Tasks'
require_heading CHANGELOG.md '## [Unreleased]'
for section in Added Changed Deprecated Removed Fixed Security; do
  require_heading CHANGELOG.md "### $section"
done
require_heading NOTICE '# Notice'
require_heading CODE_OF_CONDUCT.md '# Contributor Covenant Code of Conduct'
require_heading SUPPORT.md '## Escalation paths'
require_heading SECURITY.md '## Supported versions'
require_heading SECURITY.md '## Severity levels and response SLAs'
require_heading CONTRIBUTING.md '## Developer Certificate of Origin (DCO) / CLA'
if [ "$structure" = deep ]; then
  require_heading docs/team/project/sla-and-nfrs.md '## Service level objectives'
  require_heading docs/team/conventions/observability.md '## Structured logging'
  require_heading docs/team/modules/_template.md '- Code: `src/shared/`'
  require_heading docs/team/runbooks/secret-rotation.md '## Rotation procedure'
  require_heading docs/team/workflows/resume.md '## When to use it'
  require_heading docs/team/workflows/release.md '## Preconditions'
fi

# Keep AGENTS.md small enough for every agent to read it in full.
if [ -f AGENTS.md ]; then
  agents_lines="$(awk 'END { print NR + 0 }' AGENTS.md)"
  if [ "$agents_lines" -gt 150 ]; then
    echo "AGENTS.md is $agents_lines lines; the limit is 150." >&2
    errors=$((errors + 1))
  fi
fi

# Unfilled template slots in shared docs drift into generated repositories.
if [ -d docs/team ]; then
  placeholder_hits="$(find docs/team -type f -name '*.md' -exec grep -nE '\{\{[^}]+\}\}' {} + || true)"
  if [ -n "$placeholder_hits" ]; then
    echo "Unfilled {{placeholder}} slots under docs/team/:" >&2
    printf '%s\n' "$placeholder_hits" >&2
    if [ "${STRICT:-}" = 1 ]; then
      echo "STRICT=1: replace all placeholders before merging." >&2
      errors=$((errors + 1))
    else
      echo "Warning: replace these placeholders (STRICT=1 turns this into an error)." >&2
    fi
  fi
fi

# MAIN=1 blocks branch-local agent handoffs from reaching the default branch.
if [ "${MAIN:-}" = 1 ]; then
  collect_session_entries() {
    while IFS= read -r path; do
      [ -n "$path" ] || continue
      case "$path" in
        docs/local/agent-context/sessions/_template.md) continue ;;
        docs/local/agent-context/sessions/*) printf '%s\n' "$path" >> "$main_gate_hits" ;;
      esac
    done <<EOF
$1
EOF
  }

  if git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
    collect_session_entries "$(git ls-files -- 'docs/local/agent-context/sessions/*' || true)"
    collect_session_entries "$(git diff --cached --name-only --diff-filter=ACMR -- 'docs/local/agent-context/sessions/' || true)"

    base=''
    if git show-ref --verify --quiet refs/remotes/origin/main; then
      base='refs/remotes/origin/main'
    elif git show-ref --verify --quiet refs/heads/main; then
      base='refs/heads/main'
    fi
    if [ -n "$base" ]; then
      collect_session_entries "$(
        git diff --name-only --diff-filter=ACMR "$base"...HEAD 2>/dev/null ||
          git diff --name-only --diff-filter=ACMR "$base" HEAD 2>/dev/null ||
          true
      )"
    fi
  fi

  gate_count="$(awk 'END { print NR + 0 }' "$main_gate_hits")"
  if [ "$gate_count" -gt 0 ]; then
    echo "MAIN=1: ephemeral session handoffs cannot be merged to main:" >&2
    sort -u "$main_gate_hits" >&2
    errors=$((errors + 1))
  fi
fi

if [ -f .gitignore ]; then
  grep -q '^\.DS_Store$' .gitignore || { echo "Missing .DS_Store ignore rule" >&2; errors=$((errors + 1)); }
  grep -q '^docs/local/\*$' .gitignore || { echo "Missing docs/local/* ignore rule" >&2; errors=$((errors + 1)); }
fi

# Check relative Markdown links in tracked docs and root entry points.
files="$(find docs -type f -name '*.md' -print 2>/dev/null || true)"
files="$files
$(find .github -maxdepth 2 -type f -name '*.md' -print 2>/dev/null || true)"
files="$files
$(find . -maxdepth 1 -type f -name '*.md' -print 2>/dev/null || true)"

while IFS= read -r file; do
  [ -n "$file" ] || continue
  links="$(grep -oE '\]\([^)]+\)' "$file" | sed -E 's/^\]\(//; s/\)$//' || true)"
  while IFS= read -r link; do
    [ -n "$link" ] || continue
    case "$link" in
      http://*|https://*|mailto:*|'#'*) continue ;;
    esac
    target="${link%%#*}"
    target="${target%% *}"
    [ -n "$target" ] || continue
    if [ ! -e "$(dirname "$file")/$target" ]; then
      echo "Broken relative link in $file: $link" >> "$link_errors"
    fi
  done <<EOF
$links
EOF
done <<EOF
$files
EOF

broken="$(awk 'END { print NR + 0 }' "$link_errors")"
if [ "$broken" -gt 0 ]; then
  cat "$link_errors" >&2
  errors=$((errors + broken))
fi

if [ "$errors" -ne 0 ]; then
  echo "Documentation validation failed with $errors error(s)." >&2
  exit 1
fi

echo "Documentation validation passed."
