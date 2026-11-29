# Contributing

Thanks for contributing. Humans and AI agents follow the same rules; governance lives in
`AGENTS.md` and this page explains the workflow.

## Workflow

1. Read `AGENTS.md`, `docs/README.md`, and the task board.
2. Claim or create a task in `TASK.md` with an owner and acceptance criteria.
3. Create a focused branch and make the smallest coherent change with tests.
4. Run lint, formatting, type checks, build, tests with coverage, and
   `STRICT=1 sh scripts/validate-docs.sh`.
5. Update `TASK.md` and `CHANGELOG.md` for every meaningful change; agents also update
   `docs/local/agent-context/` (never committed).
6. Commit with a Conventional Commit and open a pull request using the PR template.
7. Run `sh scripts/setup.sh` once after cloning to activate `.githooks`.

## Branch naming

| Prefix    | Use for                                   |
| --------- | ----------------------------------------- |
| `feat/`   | New capabilities                          |
| `fix/`    | Defect fixes and regression tests         |
| `chore/`  | Tooling, dependencies, and documentation  |
| `hotfix/` | Urgent production fixes (review required) |

## Conventional Commits

`feat:`, `fix:`, `docs:`, `chore:`, `refactor:`, `test:`, `ci:`, `perf:`, `build:` — optionally with
a scope, e.g. `feat(auth): add refresh tokens`. `scripts/check-commit-msg.sh` enforces this locally
and CI checks the PR title so squash merges keep a compliant `main` history.

## Developer Certificate of Origin (DCO) / CLA

- Sign off every commit: `git commit -s -m "feat(auth): add refresh tokens"`. The `Signed-off-by`
  line certifies DCO 1.1 that you have the right to submit the contribution.
- If the project adopts a CLA, complete it before the first merge; the CLA supersedes the DCO for
  covered contributions.
- AI-generated contributions are submitted under the human contributor's sign-off; that person is
  responsible for reviewing the change and its documentation.

## Documentation rules

- `TASK.md` and `CHANGELOG.md` must be updated before committing any meaningful change.
- Personal notes and agent session state belong in git-ignored `docs/local/`.
- Never commit secrets, `.env` files, generated artifacts, or machine-specific configuration.

## Pull request checklist

- [ ] Tests added or updated and passing with coverage
- [ ] Lint, format, type check, and build passing
- [ ] `TASK.md` and `CHANGELOG.md` updated
- [ ] Local agent handoff notes updated (local only, not committed)
- [ ] Conventional Commit title and commit sign-off present
- [ ] No secrets or unrelated changes included

If a review SLA cannot be met, comment with the reason and a new target date. CODEOWNERS define
required reviewers; `SUPPORT.md` covers escalation.
