# Contributing

Thanks for contributing. This repository is shared by human developers and AI agents; the same
rules apply to everyone.

## Workflow

1. Read `AGENTS.md`, `docs/README.md`, and the relevant workflow in `docs/team/workflows/`.
2. Claim or create a task in `TASK.md` with an owner and acceptance criteria.
3. Create a focused branch and make the smallest coherent change with tests.
4. Run lint, formatting, type checks, tests, and `bash scripts/validate-docs.sh`.
5. Update `TASK.md`, `CHANGELOG.md`, and `docs/team/` for shared changes; agents also update
   `docs/local/agent-context/`.
6. Commit with a Conventional Commit and open a pull request.
7. Run `bash scripts/setup.sh` once after cloning to activate `.githooks`.

## Conventional Commits

`feat:`, `fix:`, `docs:`, `chore:`, `refactor:`, `test:`, `ci:`, `perf:`, `build:` — optionally with
a scope, e.g. `feat(auth): add refresh tokens`. `scripts/check-commit-msg.sh` enforces this.

## Human and AI documentation rules

- Shared knowledge belongs in `docs/team/` and is reviewed like code.
- `TASK.md` and `CHANGELOG.md` must be updated before committing any meaningful change.
- Personal notes and agent session state belong in git-ignored `docs/local/`.
- Never commit secrets, `.env` files, generated artifacts, or machine-specific configuration.

## Pull request checklist

- [ ] Tests added or updated and passing
- [ ] Lint, format, type check, and build passing
- [ ] `TASK.md` updated
- [ ] `CHANGELOG.md` updated under `[Unreleased]`
- [ ] `docs/team/` updated for shared system/API/architecture changes
- [ ] No secrets or unrelated changes included

Review `.github/PULL_REQUEST_TEMPLATE.md` and `docs/team/workflows/code-review.md` for details.
