# CLAUDE.md — Claude Code Entry Point

Read and follow [`@AGENTS.md`](AGENTS.md). It is the canonical rulebook for this repository; no
Claude-specific override is permitted.

## Verification

Before reporting completion:

1. Run the formatter, linter, type check, build, and tests with coverage defined in `package.json`
   (or the equivalent toolchain commands).
2. Run `STRICT=1 sh scripts/validate-docs.sh` for documentation structure, links, line budget, and
   placeholder checks. Use `MAIN=1 sh scripts/validate-docs.sh` for changes targeting `main`.
3. Run `sh scripts/check-docs.sh` when source files changed; update the owning module page if its
   `- Code:` path matches staged files.
4. Run `sh scripts/resume.sh` at session start on an existing branch; all scripts are POSIX `sh`.

## Mandatory documentation and handoff

- Update `TASK.md` and `CHANGELOG.md` for every meaningful change.
- Update `docs/team/` for shared architecture, API, security, or operational changes.
- Update `docs/local/agent-context/current-state.md` (and a session log when appropriate) with
  local-only handoff notes; never stage those files.
- Report verification results honestly; do not claim a check passed if it was skipped.
