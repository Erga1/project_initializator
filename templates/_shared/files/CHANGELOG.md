# Changelog

All notable changes to this project are documented here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and this project
adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## Policy

**Every meaningful change must be recorded under `[Unreleased]` by both human contributors and AI
agents before committing or ending a session.** Add one concise bullet under the appropriate
section (`Added`, `Changed`, `Deprecated`, `Removed`, `Fixed`, `Security`). Documentation-only work
belongs under `Changed`; security fixes belong under `Security`. Never remove entries from
`[Unreleased]` during a release without creating a dated version section.

## [Unreleased]

### Added

- Initial production-grade repository structure, agent governance, task board, dual-tier docs,
  automation scripts, Git hooks, and repository hygiene files.
- Enterprise governance artifacts: `NOTICE`, `CODE_OF_CONDUCT.md`, `SUPPORT.md`, PR/issue templates,
  issue routing configuration, and explicit CODEOWNERS rules.
- Security and release automation: dependency audits, CodeQL/static analysis, SBOM artifacts, GitHub
  release workflow for `v*.*.*` tags with changelog verification.
- Branch orientation via `scripts/resume.sh` and team docs for resume, release, SLA/NFR targets,
  observability conventions, secret rotation, and ADR 0002.
- Multi-stage CI governance, static analysis, and coverage gates, including PR title and `MAIN=1`
  ephemeral handoff checks.

### Changed

- All shell scripts and Git hooks now use strict POSIX `/bin/sh` with `set -eu`.
- `scripts/check-docs.sh` warns when staged source files belong to a module `- Code:` path whose
  documentation was not updated.
- `scripts/validate-docs.sh` enforces a 150-line `AGENTS.md` budget, detects unfilled placeholders in
  `docs/team/`, and gates ephemeral session files from `main`.
- Agent entry points and governance docs reference the new enterprise gates and workflows.

### Deprecated

### Removed

### Fixed

### Security

- Documented CVSS response SLAs, PGP disclosure contact, supported-version matrix, and secret
  rotation procedure so vulnerabilities have a predictable escalation path.
