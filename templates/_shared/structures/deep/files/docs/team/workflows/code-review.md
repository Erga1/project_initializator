# Code Review Workflow

## Author checklist

- Scope is focused and the PR description covers security impact, breaking changes, and rollback.
- Tests with coverage and documentation (`TASK.md`, `CHANGELOG.md`, `docs/team/`) are updated.
- Module pages with matching `- Code:` paths are updated for staged source changes.
- Formatter, linter, type check, build, tests, `STRICT=1 sh scripts/validate-docs.sh`, and
  `sh scripts/check-docs.sh` pass locally.
- PR title is a Conventional Commit; commits are signed off (DCO/CLA).
- No secrets, generated artifacts, or unrelated formatting changes are included.

## Reviewer checklist

- Behavior matches the acceptance criteria in `TASK.md`.
- Architecture boundaries from `../project/architecture.md` are respected.
- Error handling, authorization, input validation, and observability (request IDs, redaction) are
  correct.
- Tests cover meaningful success and failure paths; coverage did not regress.
- Shared documentation is accurate; local-only state is not committed.
- Security impact, dependency changes, and SLO effects are understood.

## Resolution

- Request changes with actionable feedback and priorities; respond within the review SLAs in
  `CONTRIBUTING.md`.
- Approve only after checks pass and all documentation obligations are met.
- Confirm `TASK.md` is moved to Completed Tasks after merge, and that all session handoffs remain
  local (`MAIN=1 sh scripts/validate-docs.sh` blocks them from `main`).
