# GEMINI.md — Gemini CLI Entry Point

Read and follow [`AGENTS.md`](AGENTS.md). It is the canonical rulebook for this repository, with
identical requirements for Gemini and every other agent.

## Verification

Before reporting completion:

1. Run the project's formatter, linter, type check, and tests.
2. Run `bash scripts/validate-docs.sh`.
3. Run `bash scripts/check-docs.sh` for source changes.

## Documentation and handoff (non-negotiable)

1. Update `TASK.md`.
2. Record the change in `CHANGELOG.md` under `[Unreleased]`.
3. Update `docs/team/` when shared system, API, or architecture behavior changed.
4. Update `docs/local/agent-context/` with session state and handoff notes.

Follow Conventional Commits and never commit secrets. See `AGENTS.md` for full details.
