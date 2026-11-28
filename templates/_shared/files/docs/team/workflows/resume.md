# Resume Workflow

## When to use it

Use this protocol whenever you return to a branch after a break, switch tickets, or take over work
from another human or AI agent. It produces a repeatable context snapshot before any code changes.

## One-command orientation

Run `scripts/resume.sh` from the repository root. It prints:

- the current branch,
- uncommitted working tree status,
- the last 10 commits,
- a diff summary against `main`,
- documentation modified in the last 7 days, and
- active local handoff files in `docs/local/agent-context/sessions/`.

Then read the most recent handoff and the relevant item in `../../../TASK.md`.

## Human protocol

1. Run `sh scripts/resume.sh` and save the output in your notes.
2. Read `../../../CHANGELOG.md` and the affected pages under `docs/team/` to understand recent
   behavior changes.
3. Confirm the task owner, status, and acceptance criteria in `TASK.md`; claim or update the item.
4. Check the diff against `main` for drift and rebase or merge only with the team's approval.
5. Continue work, then update shared and local docs before finishing.

## Agent protocol

1. Run `sh scripts/resume.sh` as the first command in a new session on an existing branch.
2. Read `docs/local/agent-context/current-state.md` and the newest session file (excluding
   `_template.md`). Never commit those local files.
3. Read the canonical rules in `../../../AGENTS.md` and the workflow for the task type
   (`feature.md`, `bugfix.md`, `chore.md`, or `code-review.md`).
4. State the resumed scope and any open question before editing code.
5. Write a fresh handoff using `../templates/session-handoff.md` and the local template at
   `../../local/agent-context/sessions/_template.md` before ending the session.

## Branch handoff hygiene

- Handoff files under `docs/local/agent-context/sessions/` are ephemeral and git-ignored; keep only
  `_template.md` tracked.
- `MAIN=1 sh scripts/validate-docs.sh` fails when a session handoff would reach `main`. Do not
  force-add these files.
- Durable decisions belong in `docs/team/decisions/`, and durable module changes belong in
  `docs/team/modules/`.

## Verification before continuing

- `sh scripts/validate-docs.sh` passes.
- The task in `TASK.md` has an owner and measurable acceptance criteria.
- Any unresolved risk is recorded in the session handoff with the next concrete step.
