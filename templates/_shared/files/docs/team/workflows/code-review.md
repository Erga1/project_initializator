# Code Review Workflow

## Author checklist

- Scope is focused and the PR description explains the problem and solution.
- Tests and documentation (`TASK.md`, `CHANGELOG.md`, `docs/team/`) are updated.
- Formatter, linter, type check, tests, and docs validation pass locally.
- No secrets, generated artifacts, or unrelated formatting changes are included.

## Reviewer checklist

- Behavior matches the acceptance criteria in `TASK.md`.
- Architecture boundaries from `docs/team/project/architecture.md` are respected.
- Error handling, authorization, and input validation are correct.
- Tests cover meaningful success and failure paths.
- Shared documentation is accurate; local-only state is not committed.
- Commit messages follow Conventional Commits.

## Resolution

- Request changes with actionable feedback and priorities.
- Approve only after checks pass and all documentation obligations are met.
- Confirm `TASK.md` is moved to Completed Tasks after merge.
