# TASK.md — Collaborative Task Board

Shared board for **human developers and AI agents**. Anyone starting work reads this file first,
claims a task, and updates its status before finishing. Status markers: `[ ]` todo, `[~]` in
progress, `[x]` done. Owners are tagged `[Human]` or `[Agent]` (optionally with a name).

## Active Sprint / Current Tasks

- [ ] `[Agent]` Set up the local environment and record the toolchain in `docs/local/agent-context/current-state.md`
  - Acceptance: dependencies install, checks run, and next steps are documented.
- [ ] `[Human]` Review the architecture map and assign the first feature
  - Acceptance: scope, owner, and acceptance criteria are recorded below.

## Backlog

- [ ] `[Human]` Replace placeholders in `LICENSE` with the legal owner and year.
- [ ] `[Human]` Configure `.github/CODEOWNERS` for your team.
- [ ] `[Agent]` Add the first domain feature following `docs/team/modules/module-name.md`.

## Blocked / Needs Review

- Nothing currently blocked. Move completed review items to **Completed Tasks**.

## Completed Tasks

- [x] `[Agent]` Establish formal repository standards — 2026-01-01 — see `CHANGELOG.md` `[Unreleased]`.

## How to use this board

1. Move an item to **Active Sprint / Current Tasks**, mark `[~]`, and set the owner.
2. Add measurable acceptance criteria before starting.
3. When finished, mark `[x]`, move it to **Completed Tasks** with today's date and the relevant
   `CHANGELOG.md` entry, then update `docs/team/` and local handoff notes.
4. Never leave a task in progress at the end of a session without a handoff note.
