# Git and Commit Conventions

## Branching

- Create a focused branch from the current default branch, e.g. `feat/auth-refresh`.
- Keep pull requests small and reviewable. Rebase or merge the latest default branch before review.

## Conventional Commits

Format: `type(scope): imperative summary`

Allowed types: `feat`, `fix`, `docs`, `chore`, `refactor`, `test`, `ci`, `perf`, `build`.

Examples:

```text
feat(auth): add refresh token rotation
fix(api): normalize upstream timeout errors
docs(team): document deployment runbook
```

- Use the imperative mood, lowercase summary, and no trailing period.
- Include a body for non-trivial changes explaining **why**, not just **what**.
- Breaking changes add `!` before the colon or a `BREAKING CHANGE:` footer.

## Enforcement

- `.githooks/commit-msg` runs `scripts/check-commit-msg.sh`.
- Run `bash scripts/setup.sh` once after cloning to set `core.hooksPath` to `.githooks`.
- Every commit that changes code must also update `TASK.md`, `CHANGELOG.md`, and, where relevant,
  `docs/team/`. `scripts/check-docs.sh` enforces this.
