# Documentation Index

This repository uses a **dual-tier documentation system** with a strict boundary between shared
knowledge and local working state.

| Tier      | Location      | Tracked in Git?                 | Audience                    |
| --------- | ------------- | ------------------------------- | --------------------------- |
| 1 — Team  | `docs/team/`  | Yes, synced with the team       | All humans and agents       |
| 2 — Local | `docs/local/` | Only `README.md` and `.gitkeep` | One developer / one machine |

## Tier 1 — `docs/team/`

Tracked and reviewable. Update it whenever a change affects shared understanding: architecture,
API contracts, conventions, decisions, modules, runbooks, workflows, or reusable solutions.

- `project/` — overview, architecture, codebase map, domain model, integrations, SLA/NFR targets
- `conventions/` — code style, documentation, commits, security, testing, observability
- `decisions/` — Architecture Decision Records (ADRs); start from `0000-template.md`
- `modules/` — per-feature documentation; copy `_template.md` and keep its `- Code:` path current
- `runbooks/` — deployment, incident response, backup/restore, secret rotation
- `solutions/` — root-cause analyses and reusable fixes (`_template.md`)
- `workflows/` — feature, bugfix, chore, code-review, resume, and release workflows
- `templates/` — reusable decision, module, handoff, and solution templates

## Tier 2 — `docs/local/`

Personal notes, debugging scratchpads, machine-specific environment details, and AI agent session
context. Everything here is ignored by Git **except** `docs/local/README.md` and
`docs/local/.gitkeep`, so transient state never pollutes team commits.

- `notes.md` — personal scratchpad
- `agent-context/README.md` — how to maintain continuity across sessions
- `agent-context/current-state.md` — live snapshot of active work
- `agent-context/sessions/_template.md` — structured handoff log (the only tracked session page)

## Rules for humans and agents

1. Shared knowledge goes to `docs/team/`; local state goes to `docs/local/`.
2. Before ending any task or session, update `TASK.md`, `CHANGELOG.md`, the relevant `docs/team/`
   pages, and `docs/local/agent-context/`.
3. Validate with `STRICT=1 sh scripts/validate-docs.sh`; it checks structure, links, the 150-line
   `AGENTS.md` budget, and unfilled `{{placeholder}}` slots.
4. Run `MAIN=1 sh scripts/validate-docs.sh` for changes targeting `main` to block ephemeral session
   handoffs.
5. Run `sh scripts/check-docs.sh` when staging source changes and update the owning module page.
6. Start a resumed branch with `sh scripts/resume.sh` and follow `team/workflows/resume.md`.
7. Never put secrets in either tier.
