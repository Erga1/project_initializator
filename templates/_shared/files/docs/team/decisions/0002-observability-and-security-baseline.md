# ADR 0002 — Observability and Security Baseline

- **Status:** Accepted
- **Date:** 2026-01-01
- **Deciders:** project maintainers
- **Supersedes:** none

## Context

Generated services needed consistent runtime signals and security controls before the first
production release. Without a shared baseline, correlation IDs, error envelopes, log redaction, and
vulnerability SLAs would vary between templates, making incidents slower to diagnose and audits
harder to pass.

## Decision

Every generated repository adopts the following baseline:

1. Structured JSON logs with a propagated request/correlation ID and redaction of secrets and PII.
2. A stable error envelope (`code`, `message`, `requestId`, `timestamp`, optional `details`) and no
   client-facing stack traces.
3. Liveness and readiness probes, request metrics, and trace context propagation across service
   boundaries.
4. Security scanning in CI: dependency audits, CodeQL/static analysis, secret hygiene checks, and
   SBOM artifacts for main and releases.
5. CVSS-based vulnerability response SLAs and a private PGP disclosure path documented in
   `SECURITY.md`.
6. SLO, RTO, and RPO targets recorded in [SLA and NFRs](../project/sla-and-nfrs.md).

Implementation details live in
[observability conventions](../conventions/observability.md) and
[security conventions](../conventions/security.md), keeping `AGENTS.md` within its 150-line budget.

## Consequences

### Positive

- Incidents can be correlated across logs, metrics, traces, and error responses.
- Security findings have predictable owners, deadlines, and evidence trails.
- Compliance reviews can point to a single documented baseline.

### Negative

- Templates ship additional middleware, configuration, and CI steps.
- Teams must tune targets and contacts to their own environment before launch.

## Alternatives considered

| Option                                      | Reason not chosen                                  |
| ------------------------------------------- | -------------------------------------------------- |
| Plain-text logs and ad-hoc error responses  | Correlation and automated alerting are unreliable. |
| Security checks only before releases        | Vulnerabilities can land between releases.         |
| Putting all operational detail in AGENTS.md | Breaks the agent context budget.                   |

## Verification

CI runs the security workflow, the documentation gate (`STRICT=1`), and tests that assert request ID
propagation and normalized error responses. `SECURITY.md` and `NOTICE` are checked during release
review.
