# AGENTS.md — Universal Agent Rules

This file is the **single source of truth** for every human contributor and every AI coding agent
(Claude Code, Gemini CLI, OpenAI Codex, Cursor, Windsurf, Copilot, and any other tool). Tool-specific
entry points (`CLAUDE.md`, `GEMINI.md`, `.cursorrules`, `.github/copilot-instructions.md`) only
point here. If they ever disagree, **this file wins**.

## 1. Scope and authority

- Treat `AGENTS.md` as binding project policy. Read it before making changes.
- Respect repository boundaries: do not edit generated artifacts, lockfiles, vendored code, or
  `docs/local/` from automated routines unless the task explicitly asks for it.
- Never commit secrets, credentials, `.env` files, or machine-specific paths. Use `.env.example`
  with placeholder values instead.
- Never rewrite history or force-push without explicit human approval.
- For security, legal, or support work, also read `SECURITY.md`, `NOTICE`, and `SUPPORT.md`.

## 2. Architecture boundaries

- Keep code layered and domain-oriented. Follow the layout documented in
  `docs/team/project/architecture.md` and `docs/team/project/codebase-map.md`.
- Features own their components, hooks/controllers, services, and types. Shared code belongs in
  explicitly shared directories (`src/shared/`, `src/lib/`, `src/common/`, etc.).
- Dependencies point inward: presentation may use application/domain code, but domain code must not
  import framework-specific UI or transport details.
- Do not introduce a new top-level directory or cross-layer dependency without an Architecture
  Decision Record in `docs/team/decisions/`.

## 3. Code style and quality

- Follow `docs/team/conventions/code-style.md` and the formatter/linter configuration at the root.
- Make the smallest coherent change. Do not reformat unrelated code or add speculative abstractions.
- Prefer explicit, typed interfaces, descriptive names, and pure functions where practical.
- Handle errors deliberately. Never silently swallow failures or log secrets.

## 4. Testing and verification

- Add or update tests for every behavior change. Follow `docs/team/conventions/testing.md`.
- Before concluding work, run the applicable checks: formatter, linter, type check, build, and tests
  with coverage. Report exactly what was run and its result.
- Run `STRICT=1 sh scripts/validate-docs.sh` before any PR; unresolved `{{placeholder}}` slots in
  `docs/team/` fail this gate. Run `MAIN=1 sh scripts/validate-docs.sh` for changes targeting `main`
  to block ephemeral session handoffs.
- Committing staged source changes also runs `sh scripts/check-docs.sh`; update `TASK.md`,
  `CHANGELOG.md`, `docs/team/`, and the owning module page.
- All repository scripts are strict POSIX `/bin/sh`; invoke them with `sh`, not `bash` features.
- If a check cannot run in the environment, say so explicitly; never claim it passed.
- Keep tests deterministic and independent of local machine state.

## 5. Security and observability

- Validate and normalize all external input at system boundaries.
- Keep secrets in environment variables; never hard-code tokens, passwords, or private URLs.
- Review dependency changes for supply-chain risk and obey `docs/team/conventions/security.md`.
- Report vulnerabilities through `SECURITY.md` (private PGP contact and CVSS SLAs); never disclose
  them in public issues or changelogs.
- Propagate request/correlation IDs, emit structured logs, and return the stable error envelope
  documented in `docs/team/conventions/observability.md`.
- Respect the latency, availability, RTO, and RPO targets in
  `docs/team/project/sla-and-nfrs.md`.

## 6. Git and commits

- Use Conventional Commits: `feat:`, `fix:`, `docs:`, `chore:`, `refactor:`, `test:`, `ci:`,
  `perf:`, or `build:` with an optional scope, e.g. `feat(auth): add refresh tokens`.
- Branch names use `feat/`, `fix/`, `chore/`, or `hotfix/` prefixes. Squash-merge PR titles must also
  be Conventional Commits; CI validates the PR title.
- Keep commits focused; include code, tests, and required documentation in the same commit.
- Never commit directly to a protected branch without review. Open a pull request using
  `.github/PULL_REQUEST_TEMPLATE.md`; respect the review SLAs in `CONTRIBUTING.md`.

## 7. Mandatory updates before finishing any task or session

Before concluding any task or session, **every AI agent MUST**:

1. Update `TASK.md` (status, owner, acceptance criteria, and any blocked work).
2. Record changes in `CHANGELOG.md` under `[Unreleased]` using the correct Keep a Changelog section.
3. Update `docs/team/` for shared system, API, architecture, security, or operational changes.
4. Update `docs/local/agent-context/` with session state and handoff notes (local-only, ignored by
   Git). Never stage these files on `main`.

Human contributors follow the same first three rules. Documentation that changes shared
understanding belongs in `docs/team/`; personal scratchpads and transient agent state belong in
`docs/local/`. See `docs/README.md` for the full dual-tier policy.

## 8. Orientation and handoff standard

- Run `sh scripts/resume.sh` when returning to a branch: it reports the branch, status, last 10
  commits, diff versus `main`, recent docs, and active local handoffs. See
  `docs/team/workflows/resume.md`.
- Finish with a concise summary containing: what changed, files touched, verification commands and
  results, remaining risks, and the next concrete step. Use
  `docs/team/templates/session-handoff.md` for the durable team-visible format and
  `docs/local/agent-context/sessions/_template.md` for local continuity.
- Follow `docs/team/workflows/release.md` for version tags, changelog verification, and SBOM
  evidence.
