# GitHub Copilot instructions — entry point only

All work in this repository is governed by [`AGENTS.md`](../AGENTS.md). Treat it as authoritative.

Key requirements:

- Respect the documented architecture and layer boundaries.
- Add tests and run the project's lint/type-check/build/test-with-coverage commands before finishing.
- Run `STRICT=1 sh scripts/validate-docs.sh`; `MAIN=1` blocks ephemeral session handoffs on `main`.
- Run `sh scripts/check-docs.sh` for staged source changes and update the owning module page.
- Run `sh scripts/resume.sh` when resuming a branch; repository scripts are POSIX `sh`.
- Use Conventional Commits and `feat/`, `fix/`, `chore/`, or `hotfix/` branch names; never commit
  secrets or environment files.
- Update `TASK.md`, `CHANGELOG.md`, and `docs/team/` for shared changes.
- Keep transient session state in git-ignored `docs/local/agent-context/`.
