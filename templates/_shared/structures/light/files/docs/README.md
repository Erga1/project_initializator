# Documentation Index

This lightweight repository uses two tiers: a small tracked team tier and a git-ignored local tier.

| Tier      | Location      | Tracked in Git?                 | Audience                    |
| --------- | ------------- | ------------------------------- | --------------------------- |
| 1 — Team  | `docs/`       | Yes, synced with the team       | All humans and agents       |
| 2 — Local | `docs/local/` | Only `README.md` and `.gitkeep` | One developer / one machine |

## Tier 1 — `docs/`

The tracked tier holds only this index. Durable decisions and runbooks can be added here when the
project needs them; start with `TASK.md` and `CHANGELOG.md` at the repository root.

## Tier 2 — `docs/local/`

Personal notes, debugging scratchpads, machine-specific environment details, and AI agent session
context. Everything here is ignored by Git **except** `docs/local/README.md` and
`docs/local/.gitkeep`, so transient state never pollutes team commits.

- `notes.md` — personal scratchpad
- `agent-context/README.md` — how to maintain continuity across sessions
- `agent-context/current-state.md` — live snapshot of active work
- `agent-context/sessions/_template.md` — structured handoff log (the only tracked session page)

## Rules for humans and agents

1. Shared knowledge goes into tracked docs; local state goes into `docs/local/`.
2. Before ending any task or session, update `TASK.md`, `CHANGELOG.md`, and
   `docs/local/agent-context/`.
3. Validate with `STRICT=1 sh scripts/validate-docs.sh`; it checks structure, links, the 150-line
   `AGENTS.md` budget, and unfilled `{{placeholder}}` slots in tracked docs.
4. Run `MAIN=1 sh scripts/validate-docs.sh` for changes targeting `main` to block ephemeral session
   handoffs.
5. Run `sh scripts/check-docs.sh` when staging source changes.
6. Start a resumed branch with `sh scripts/resume.sh` and read `AGENTS.md`.
7. Never put secrets in either tier.
