# CLAUDE.md — Claude Code Entry Point

Read and follow [`@AGENTS.md`](AGENTS.md). It is the canonical rulebook for this repository; no
Claude-specific override is permitted.

## Verification

Before reporting completion:

1. Run the formatter, linter, type check, and test commands defined in `package.json` (or the
   equivalent toolchain commands for this project).
2. Run `bash scripts/validate-docs.sh` to check documentation structure and links.
3. Run `bash scripts/check-docs.sh` when source files changed to confirm documentation was updated.

## Mandatory documentation and handoff

- Update `TASK.md` and `CHANGELOG.md` for every meaningful change.
- Update `docs/team/` for shared architecture, API, or operational changes.
- Update `docs/local/agent-context/current-state.md` (and a session log when appropriate) with
  local-only handoff notes.
- Report verification results honestly; do not claim a check passed if it was skipped.
