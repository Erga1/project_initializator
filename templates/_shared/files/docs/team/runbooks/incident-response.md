# Incident Response Runbook

## When to use it

Production is degraded, unavailable, or behaving incorrectly.

## Prerequisites

- Incident commander and communication channel assigned.
- Access to logs, metrics, and the deployment platform (no credentials in notes).

## Procedure

1. Declare the incident with severity and start time.
2. Assess user impact and freeze unrelated deployments.
3. Identify the last known-good version and recent changes in `CHANGELOG.md`.
4. Mitigate first (rollback, feature flag, or scale); diagnose second.
5. Record decisions and timelines in the incident channel.

## Verification

- User-facing symptoms are gone and health checks pass.
- Stakeholders are notified of resolution.

## Follow-up

Write a blameless postmortem, add a reusable fix under `docs/team/solutions/`, and add regression
tests where applicable.

## Escalation

Escalate to the service owner and security contact if data or credentials may be affected.
