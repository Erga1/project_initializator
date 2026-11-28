# Observability Conventions

Every runtime must answer three questions without reading source code: what happened, which request
caused it, and how long it took. These conventions implement the targets in
[SLA and NFRs](../project/sla-and-nfrs.md) and the baseline in
[ADR 0002](../decisions/0002-observability-and-security-baseline.md).

## Structured logging

- Emit JSON logs to stdout with `timestamp`, `level`, `message`, `service`, `environment`, and
  `requestId` fields. Human-readable pretty printing is for local development only.
- Propagate `X-Request-Id` (or generate one at the edge) across middleware, service calls, and
  outbound requests. Return the same ID in error responses.
- Log at `info` for lifecycle and completed requests, `warn` for recoverable degradation, and
  `error` for failed operations with a stable error code.
- Never log credentials, authorization headers, raw request bodies containing PII, tokens, or
  database connection strings. Redact by key name at the logger boundary.
- Include `userId` only as a non-reversible identifier when policy permits it; otherwise omit it.

## Metrics

- Expose request count, error count, and latency histograms labelled by route, method, and status
  class. Avoid unbounded label values such as full URLs or user IDs.
- Instrument dependency calls with success/failure counters and duration histograms.
- Record business events (signup, checkout, job completion) with stable names and no PII in labels.
- Alert on SLO burn rate and saturation, and route alerts to the on-call channel named in
  [incident response](../runbooks/incident-response.md).

## Tracing

- Start a trace at the entry point and pass the trace context through queues and HTTP clients.
- Name spans after operations (`users.findById`, `auth.refreshToken`), not implementation details.
- Attach error codes and dependency names to spans; never attach secrets or raw payloads.
- Sampling must still retain 100% of error and slow-request traces.

## Request and error contract

- Accept `X-Request-Id` from trusted callers and validate its format before echoing it.
- Error responses use a stable envelope: `code`, `message`, `requestId`, `timestamp`, and optional
  `details`. Do not expose stack traces to clients.
- Map domain errors to documented status codes; keep codes stable across releases.

## Verification

- Tests assert that a generated request ID appears in logs and error responses.
- Local runs and CI review logs for accidental PII/secret output.
- Dashboards and alerts are reviewed with the SLO table in `../project/sla-and-nfrs.md` after each
  release.
