#!/bin/sh
# Require shared documentation updates when source code changes are staged.
set -eu

cd "$(dirname "$0")/.."

structure=deep
if [ -f scripts/structure.env ]; then
  . ./scripts/structure.env
  structure="${PROJECT_STRUCTURE:-$structure}"
fi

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

if [ "$structure" = deep ] && printf '%s\n' "$code_change" | grep -qE '^src/|^lib/'; then
  if ! printf '%s\n' "$staged" | grep -q '^docs/team/'; then
    echo "Documentation check failed: source changed but docs/team/ was not updated." >&2
    missing=1
  fi
fi

# Module pages declare the source paths they own as `- Code: \`path/\`` metadata.
# A staged source file under such a path requires the module page to be updated too.
for doc in docs/team/modules/*.md; do
  [ -f "$doc" ] || continue
  if printf '%s\n' "$staged" | grep -Fxq "$doc"; then
    continue
  fi

  code_paths="$(sed -n 's/^- Code: `\([^`]*\)`.*/\1/p' "$doc" || true)"
  [ -n "$code_paths" ] || continue

  while IFS= read -r code_path; do
    [ -n "$code_path" ] || continue
    while :; do
      case "$code_path" in
        */) code_path="${code_path%/}" ;;
        *) break ;;
      esac
    done
    [ -n "$code_path" ] || continue

    matched=''
    while IFS= read -r file; do
      [ -n "$file" ] || continue
      case "$file" in
        "$code_path"|"$code_path"/*)
          matched="$file"
          break
          ;;
      esac
    done <<EOF
$staged
EOF

    if [ -n "$matched" ]; then
      echo "Warning: staged source '$matched' is owned by $doc (\`$code_path/\`)." >&2
      echo "         Update $doc in the same commit, or adjust its - Code: metadata." >&2
    fi
  done <<EOF
$code_paths
EOF
done

if [ "$missing" -ne 0 ]; then
  echo "Update the shared docs (and local agent-context notes) before committing." >&2
  exit 1
fi

echo "Documentation check passed."
