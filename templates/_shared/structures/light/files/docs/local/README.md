# Local Documentation (tracked index)

This directory holds **local-only** material: personal developer notes, debugging scratchpads,
machine-specific environment notes, and AI agent session context/handoffs.

Everything under `docs/local/` is ignored by Git **except this README and `.gitkeep`**. That keeps
the directory structure available in every clone while preventing local notes and agent handoffs
from entering team commits.

## What belongs here

- `notes.md` — private scratchpad for investigations and local setup details.
- `agent-context/README.md` — instructions for maintaining continuity across sessions.
- `agent-context/current-state.md` — live snapshot of active work, open questions, and next steps.
- `agent-context/sessions/_template.md` — structured session handoff template.

## What does not belong here

- Shared architecture, API contracts, decisions, or procedures → tracked docs under `docs/`.
- Secrets or credentials → environment variables / secret manager only.
- Commit-worthy task status or change records → `TASK.md` and `CHANGELOG.md`.

Agents must update `docs/local/agent-context/` before ending a session. Human contributors may use
these files freely without worrying about accidental commits.
