# Contributing

Thanks for contributing. This repository is shared by human developers and AI agents; the same
rules apply to everyone. Governance is defined in `AGENTS.md`; this page explains the workflow.

## Workflow

1. Read `AGENTS.md`, `docs/README.md`, and the relevant workflow in `docs/team/workflows/`.
2. Claim or create a task in `TASK.md` with an owner and acceptance criteria.
3. Create a focused branch (see naming rules below) and make the smallest coherent change with tests.
4. Run lint, formatting, type checks, build, tests with coverage, and
   `STRICT=1 sh scripts/validate-docs.sh`.
5. Update `TASK.md`, `CHANGELOG.md`, and `docs/team/` for shared changes; agents also update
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

Include a short kebab-case description, for example `feat/refresh-token-rotation`.

## Conventional Commits

`feat:`, `fix:`, `docs:`, `chore:`, `refactor:`, `test:`, `ci:`, `perf:`, `build:` — optionally with
a scope, e.g. `feat(auth): add refresh tokens`. `scripts/check-commit-msg.sh` enforces this locally
and CI checks the PR title so squash merges keep a compliant `main` history.

## Developer Certificate of Origin (DCO) / CLA

- Sign off every commit: `git commit -s -m "feat(auth): add refresh tokens"`. The `Signed-off-by`
  line certifies DCO 1.1 that you have the right to submit the contribution.
- If the project adopts a CLA, complete it before the first merge; the CLA supersedes the DCO for
  covered contributions. Record the requirement in this file and in the PR checklist.
- AI-generated contributions are submitted under the human contributor's sign-off; that person is
  responsible for reviewing the change and its documentation.

## Human and AI documentation rules

- Shared knowledge belongs in `docs/team/` and is reviewed like code.
- `TASK.md` and `CHANGELOG.md` must be updated before committing any meaningful change.
- When staged source falls under a module's `- Code:` path, update that module page too.
- Personal notes and agent session state belong in git-ignored `docs/local/`.
- Never commit secrets, `.env` files, generated artifacts, or machine-specific configuration.

## Pull request checklist

- [ ] Tests added or updated and passing with coverage
- [ ] Lint, format, type check, and build passing
- [ ] `TASK.md` updated
- [ ] `CHANGELOG.md` updated under `[Unreleased]`
- [ ] `docs/team/` updated for shared system/API/architecture/security changes
- [ ] Module `- Code:` paths reviewed and affected pages updated
- [ ] No secrets or unrelated changes included
- [ ] Conventional Commit title and commit sign-off present

## Review SLAs

| Stage                   | Target                                        |
| ----------------------- | --------------------------------------------- |
| First review response   | Within 2 business days                        |
| Review completion       | Within 5 business days for standard PRs       |
| Security / SEV1 hotfix  | Same business day; escalate per `SECURITY.md` |
| Re-review after changes | Within 1 business day                         |

If an SLA cannot be met, comment with the reason and a new target date. CODEOWNERS define required
reviewers; see `docs/team/workflows/code-review.md` for the review checklist and
`SUPPORT.md` for escalation.
