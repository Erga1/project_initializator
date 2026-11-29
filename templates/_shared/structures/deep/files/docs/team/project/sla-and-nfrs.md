# Service Level Agreements and Non-Functional Requirements

This page defines the default targets for generated services. Replace the numbers with
product-specific commitments during the first architecture review; record any change with an ADR
in `docs/team/decisions/`.

## Service level objectives

| Objective           | Default target                    | Measurement source                     |
| ------------------- | --------------------------------- | -------------------------------------- |
| Availability        | 99.9% monthly (43m 12s downtime)  | Uptime probe on `/health/live`         |
| Readiness           | Ready within 30s of process start | `/health/ready` including dependencies |
| Request latency p95 | < 300 ms for read paths           | Request metrics by route               |
| Request latency p99 | < 1 s for read paths              | Request metrics by route               |
| Error budget        | 0.1% failed requests per 30 days  | 5xx and unhandled exception rate       |
| Change failure rate | < 15% of releases requiring a fix | Release and incident log               |
| Mean time to detect | < 5 minutes for SEV1              | Alerting and incident timeline         |

## Latency and throughput

- Publish per-route latency histograms and correlate every request with a request ID.
- Define a load profile (concurrent users, requests per second, payload sizes) before launch.
- Degrade gracefully when a non-critical dependency is unavailable; never block health probes on
  optional integrations.

## Recovery objectives

| Metric                         | Default target         | Notes                                      |
| ------------------------------ | ---------------------- | ------------------------------------------ |
| RTO (Recovery Time Objective)  | 1 hour                 | Time to restore service after SEV1         |
| RPO (Recovery Point Objective) | 15 minutes             | Maximum acceptable data loss               |
| Backup frequency               | Daily, plus pre-deploy | Verify restores quarterly                  |
| Rollback time                  | < 15 minutes           | Feature flag or previous immutable release |

See [incident response](../runbooks/incident-response.md) and
[backup and restore](../runbooks/backup-restore.md) for the procedures behind these targets.

## Security and compliance

- Follow the CVSS response SLAs in `SECURITY.md` and the controls in
  [security conventions](../conventions/security.md).
- Encrypt data in transit; encrypt sensitive data at rest through the platform's managed keys.
- Treat logs and traces as potentially sensitive: scrub PII, tokens, and secrets at the source.
- Retain audit logs for 90 days by default, or longer where regulation requires it.
- Generate an SBOM for every release; see the security workflow in `.github/workflows/security.yml`.

## Observability commitments

- Structured logs, metrics, and traces must share the same correlation ID on a request.
- Every error response includes a stable code, message, request ID, and timestamp.
- Alert on SLO burn rate, not just individual host thresholds.
- Document instrumentation in [observability conventions](../conventions/observability.md) and the
  rationale in [ADR 0002](../decisions/0002-observability-and-security-baseline.md).

## Review cadence

Review these targets quarterly and after every SEV1/SEV2 incident. Update `CHANGELOG.md` and open a
pull request using the PR template when commitments change.
