# Security Conventions

- Never commit secrets, API keys, private URLs, tokens, or `.env` files. Use `.env.example` with
  placeholders and rotate any credential that was exposed using
  `../runbooks/secret-rotation.md`.
- Validate and sanitize all external input at the system boundary; authorize every protected
  operation server-side.
- Use parameterized database queries / ORM APIs; never concatenate untrusted input into queries.
- Keep dependencies updated through Dependabot and review security advisories before merging. CI
  runs dependency audits, CodeQL/static analysis, and secret scanning; see
  `.github/workflows/security.yml`.
- Add security headers, CORS restrictions, and rate limits where the platform supports them.
- Log security-relevant events without logging credentials or personal data; see
  `observability.md` for redaction and correlation ID rules.
- Map findings to CVSS v3.1 and honor the severity SLAs in `SECURITY.md`. Report vulnerabilities
  privately (including the PGP contact path); do not disclose issues publicly before a fix is
  released.
- Record security fixes in `CHANGELOG.md` under `Security` and update this page if policy changes.
- Generate and attach an SBOM for main pushes and releases so third-party attribution stays
  auditable (`NOTICE`).
