# Runbooks

Operational procedures for deployment, rollback, incident response, and routine maintenance.
Every runbook must be executable by an on-call engineer who did not write the code.

## Index

| Runbook           | Purpose                                                                             | Owner |
| ----------------- | ----------------------------------------------------------------------------------- | ----- |
| Deployment        | `docs/team/runbooks/deployment.md` — create when the deployment target is chosen.   | TBD   |
| Incident response | `docs/team/runbooks/incident-response.md` — create before the first release.        | TBD   |
| Backup / restore  | `docs/team/runbooks/backup-restore.md` — create when persistent data is introduced. | TBD   |
| Secret rotation   | `secret-rotation.md` — scheduled, exposure, and offboarding rotation procedure.     | TBD   |

## Standard structure

1. **When to use it** — symptoms or trigger.
2. **Prerequisites** — access, tools, and environment names (never values).
3. **Procedure** — numbered, copyable steps.
4. **Verification** — how to confirm success.
5. **Rollback** — how to undo the action safely.
6. **Escalation** — who to contact and where to record the incident.

Keep secrets out of runbooks; reference the secret manager and variable names instead.
