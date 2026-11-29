# ADR 0001 — Formal Repository Standards

- **Status:** Accepted
- **Date:** 2026-01-01
- **Deciders:** project maintainers
- **Supersedes:** none

## Context

Generated projects previously shipped minimal demo code without shared governance, collaborative
task tracking, documentation structure, or automated enforcement. Different agents and contributors
could follow different rules, causing inconsistent architecture and undocumented changes.

## Decision

Every generated repository includes:

1. A canonical `AGENTS.md` with thin entry points for Claude, Gemini, Cursor, and Copilot.
2. A shared `TASK.md` board and Keep a Changelog `CHANGELOG.md`.
3. Dual-tier docs: tracked `docs/team/` and git-ignored `docs/local/`.
4. Enforcement scripts and Git hooks for commit messages, documentation changes, and docs
   validation.
5. Standard hygiene files: license, contributing guide, security policy, CODEOWNERS, PR/issue
   templates, CI, Dependabot, and editor/tooling configuration.

## Consequences

### Positive

- Consistent, reviewable knowledge for humans and agents across all templates.
- Documentation drift and non-conventional commits are caught locally and in CI.
- Local agent state cannot pollute team commits.

### Negative

- More files in every generated project.
- Contributors must run `scripts/setup.sh` once to activate hooks.

## Alternatives considered

| Option                                                  | Reason not chosen                    |
| ------------------------------------------------------- | ------------------------------------ |
| Per-tool agent instruction files with independent rules | Rules drift between agents.          |
| Track all docs, including agent scratchpads             | Local state leaks into team history. |
| CI-only checks                                          | Feedback arrives too late.           |

## Verification

Tests generate every template/language combination and assert the governance, docs, scripts, hooks,
and hygiene files are present. `scripts/validate-docs.sh` runs locally and in CI.
