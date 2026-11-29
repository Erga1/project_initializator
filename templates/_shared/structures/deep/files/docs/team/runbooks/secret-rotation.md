# Secret Rotation Runbook

## When to use it

Use this runbook on a scheduled rotation, when a credential may have been exposed, when a team
member with access leaves, or when a provider announces a compromise. Follow
[incident response](incident-response.md) in parallel for suspected exposure.

## Prerequisites

- Access to the secret manager and the deployment platform for each environment.
- A list of secret **names** and owning services (never values) from configuration and
  `.env.example`.
- Named owner for rotation and a second reviewer for production changes.

## Rotation procedure

1. **Confirm scope.** List every environment and consumer of the secret. Check deployment history
   and `CHANGELOG.md` for recent changes that may use it.
2. **Issue the replacement.** Create a new credential in the provider with the least privilege
   needed. Record its name and expiry in the secret manager, not in issues or docs.
3. **Deploy the replacement.** Add the new value to the secret manager under a new version, update
   consumers, and roll out using the [deployment runbook](deployment.md). Prefer dual-credential
   windows where the provider supports them.
4. **Verify.** Confirm health probes, authentication flows, and dependency calls succeed with the
   new secret. Review logs via [observability conventions](../conventions/observability.md) without
   printing values.
5. **Revoke the old credential.** Disable and delete the previous version after the verification
   window. Record the exact revocation time.
6. **Update the record.** Note rotation date, owner, and outcome in `TASK.md` and add a `Security`
   entry to `CHANGELOG.md` when the change affected releases.
7. **Close the loop.** For exposure incidents, complete the postmortem steps in
   [incident response](incident-response.md) and follow the disclosure process in
   `../../../SECURITY.md`.

## Verification

- No service references the revoked value; searches for the old secret name return no active
  configuration.
- Metrics and error rates return to baseline after rollout.
- Secret manager audit log shows issue, deploy, and revoke events with timestamps.

## Rollback

If the new credential breaks a dependency, restore the previous secret version from the secret
manager and redeploy. Keep the old credential active until rollback is confirmed, then repeat the
procedure with a corrected replacement. Revoke any credential that was exposed during the attempt.

## Escalation

Escalate to the service owner and security contact immediately if the secret was publicly exposed,
committed to Git, or used from an untrusted machine. Rotate first, investigate second. Review the
CVSS SLAs in `../../../SECURITY.md` and the targets in
[../project/sla-and-nfrs.md](../project/sla-and-nfrs.md).
