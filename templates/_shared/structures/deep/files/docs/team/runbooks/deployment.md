# Deployment Runbook

## When to use it

Releasing a validated change to an environment.

## Prerequisites

- Merge approval and passing CI.
- Access to the target environment and secret manager.
- The release version or commit SHA from `CHANGELOG.md`.

## Procedure

1. Confirm the target environment and current version.
2. Back up persistent data when the deployment includes schema or data changes.
3. Apply migrations as documented by the template's database tooling.
4. Deploy the artifact and run health checks.
5. Monitor error rates and resource usage for the agreed observation window.

## Verification

- Health endpoint or smoke test passes.
- Key user flow succeeds in the target environment.

## Rollback

Redeploy the previous known-good artifact, reverse migrations only if safe, and record the incident.

## Escalation

Contact the service owner and link the incident in `docs/local/agent-context/` notes if work
continues across sessions.
