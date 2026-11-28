# Integrations

Catalog every external system and how the application talks to it. Never store credentials here.

## Template

| Integration | Purpose                 | Protocol / client      | Configuration keys                          | Failure behavior                     | Owner |
| ----------- | ----------------------- | ---------------------- | ------------------------------------------- | ------------------------------------ | ----- |
| Example API | Describe the capability | HTTP via shared client | `EXAMPLE_API_BASE_URL`, `EXAMPLE_API_TOKEN` | Retry with backoff, then typed error | TBD   |

## Rules

- Access external systems through a dedicated client/service, never directly from UI or domain
  code.
- Normalize errors into the project's typed error model before exposing them to callers.
- Document timeouts, retries, rate limits, idempotency, and data sensitivity.
- Keep secrets in environment variables and reference their **names** here only.
- Update this page and `CHANGELOG.md` when contracts change.
