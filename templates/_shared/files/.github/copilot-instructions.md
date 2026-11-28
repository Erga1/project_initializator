# GitHub Copilot instructions — entry point only

All work in this repository is governed by [`AGENTS.md`](../AGENTS.md). Treat it as authoritative.

Key requirements:

- Respect the documented architecture and layer boundaries.
- Add tests and run the project's lint/type-check/test commands before finishing.
- Use Conventional Commits and never commit secrets or environment files.
- Update `TASK.md`, `CHANGELOG.md`, and `docs/team/` for shared changes.
- Keep transient session state in git-ignored `docs/local/agent-context/`.
