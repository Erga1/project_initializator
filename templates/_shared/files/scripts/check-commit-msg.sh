#!/usr/bin/env bash
# Enforce Conventional Commits for the current commit message.
set -euo pipefail

message_file="${1:-.git/COMMIT_EDITMSG}"

if [ ! -f "$message_file" ]; then
  echo "Commit message file not found: $message_file" >&2
  exit 1
fi

subject=''
while IFS= read -r line || [ -n "$line" ]; do
  case "$line" in
    '#'*|'') continue ;;
  esac
  subject="$line"
  break
done < "$message_file"

pattern='^(feat|fix|docs|chore|refactor|test|ci|perf|build)(\([a-zA-Z0-9._/-]+\))?!?: .+'
if printf '%s\n' "$subject" | grep -Eq "$pattern"; then
  exit 0
fi

echo "Invalid commit message: $subject" >&2
echo "Use a Conventional Commit: feat:, fix:, docs:, chore:, refactor:, test:, ci:, perf:, or build:." >&2
echo "Example: feat(auth): add refresh token rotation" >&2
exit 1
