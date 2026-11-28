# Testing Conventions

## Test levels

- **Unit:** pure logic, services, and utilities; no network or real filesystem.
- **Integration:** HTTP handlers, database repositories, and feature flows with controlled
  dependencies.
- **End-to-end / widget:** full application paths where the toolchain supports them.

## Rules

- Every bug fix adds a regression test; every behavior change updates the affected test.
- Name tests after observable behavior, not implementation details.
- Arrange, act, assert. Use deterministic fixtures and clean up resources.
- Never test against production services or real credentials.
- Run the full suite locally before opening a pull request; CI runs lint, type-check, tests, and
  documentation validation.
- Cover error and authorization paths, not only the happy path.
