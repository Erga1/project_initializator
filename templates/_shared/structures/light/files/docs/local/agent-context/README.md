# Agent Context (local only)

These files are ignored by Git. They exist so **any AI agent resuming work on this machine** can
reconstruct recent decisions, verification results, and next steps.

## Files

- `current-state.md` — always keep this current: active task, changed files, open questions, next
  step, last verification result.
- `sessions/_template.md` — copy into `sessions/YYYY-MM-DD.md` for a structured handoff.

## Rules

1. At the start of a session, read `AGENTS.md`, `TASK.md`, `CHANGELOG.md`, and `current-state.md`.
2. During work, keep `current-state.md` accurate enough for a cold handoff.
3. Before ending a session, write a session log from the template and update the tracked docs that
   exist in this project.
4. Never put secrets here, and never copy this directory into a commit.
