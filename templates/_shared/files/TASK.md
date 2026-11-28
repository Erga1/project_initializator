# TASK.md — Collaborative Task Board

Shared board for **human developers and AI agents**. Anyone starting work reads this file first,
claims a task, and updates its status before finishing. Status markers: `[ ]` todo, `[~]` in
progress, `[x]` done. Owners are tagged `[Human]` or `[Agent]` (optionally with a name).

## Active Sprint / Current Tasks

- [ ] `[Agent]` Set up the local environment and record the toolchain in `docs/local/agent-context/current-state.md`
  - Acceptance: dependencies install, checks run, and next steps are documented.
- [ ] `[Human]` Review the architecture map and assign the first feature
  - Acceptance: scope, owner, and acceptance criteria are recorded below.
- [ ] `[Human]` Replace template contacts, CODEOWNERS, and SLA targets with real project values
  - Acceptance: `SECURITY.md`, `SUPPORT.md`, `CODE_OF_CONDUCT.md`, `NOTICE`, `CODEOWNERS`, and
    `docs/team/project/sla-and-nfrs.md` match the team; no `{{placeholder}}` slots remain.

## Backlog

- [ ] `[Human]` Replace placeholders in `LICENSE` and `NOTICE` with the legal owner and year.
- [ ] `[Human]` Configure `.github/CODEOWNERS` for your team and confirm review SLAs.
- [ ] `[Agent]` Add the first domain feature following `docs/team/modules/_template.md`.
- [ ] `[Agent]` Point the observability dashboard and alerts at the SLOs in
  `docs/team/project/sla-and-nfrs.md`.

## Blocked / Needs Review

- Nothing currently blocked. Move completed review items to **Completed Tasks**.

## Completed Tasks

- [x] `[Agent]` Establish formal repository standards — 2026-01-01 — see `CHANGELOG.md` `[Unreleased]`.
- [x] `[Agent]` Establish enterprise governance, security baselines, and release automation —
  see `CHANGELOG.md` `[Unreleased]`.

## How to use this board

1. Move an item to **Active Sprint / Current Tasks**, mark `[~]`, and set the owner.
2. Add measurable acceptance criteria before starting.
3. When finished, mark `[x]`, move it to **Completed Tasks** with today's date and the relevant
   `CHANGELOG.md` entry, then update `docs/team/` and local handoff notes.
4. Never leave a task in progress at the end of a session without a handoff note.
5. Committing source changes requires this board, `CHANGELOG.md`, and the owning module doc to be
   updated; CI enforces `STRICT=1` docs validation and `MAIN=1` handoff hygiene.
