# GEMINI.md — Gemini CLI Entry Point

Read and follow [`AGENTS.md`](AGENTS.md). It is the canonical rulebook for this repository, with
identical requirements for Gemini and every other agent.

## Verification

Before reporting completion:

1. Run the project's formatter, linter, type check, build, and tests with coverage.
2. Run `STRICT=1 sh scripts/validate-docs.sh`; `MAIN=1 sh scripts/validate-docs.sh` blocks ephemeral
   session handoffs from reaching `main`.
3. Run `sh scripts/check-docs.sh` for staged source changes and update the matching module doc.
4. Run `sh scripts/resume.sh` when resuming a branch. Scripts are POSIX `sh` (no Bash-only syntax).

## Documentation and handoff (non-negotiable)

1. Update `TASK.md`.
2. Record the change in `CHANGELOG.md` under `[Unreleased]`.
3. Update `docs/team/` when shared system, API, architecture, security, or operational behavior
   changes.
4. Update `docs/local/agent-context/` with session state and handoff notes (local only).

Follow Conventional Commits, branch naming in `CONTRIBUTING.md`, and the PR title gate. Never commit
secrets. See `AGENTS.md` for full details.
