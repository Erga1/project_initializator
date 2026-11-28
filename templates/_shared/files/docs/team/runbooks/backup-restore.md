# Backup and Restore Runbook

## When to use it

Before destructive changes, on a scheduled recovery drill, or during data-loss incidents.

## Prerequisites

- Know which persistent stores the service uses (see `../project/integrations.md`).
- Confirm backup retention policy and access.

## Procedure

1. Create a timestamped backup and verify its size/checksum.
2. Record the restore target and confirm it is not production unless explicitly approved.
3. Restore into an isolated environment first.
4. Verify record counts and representative queries.
5. Only then restore to the intended target with approval.

## Verification

- Application health checks and data integrity checks pass after restore.

## Rollback

Stop writes, preserve the corrupted state for analysis, and restore the previous backup.

## Escalation

Notify the data owner; record security-relevant incidents per `SECURITY.md`.
