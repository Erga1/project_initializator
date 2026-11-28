# Security Conventions

- Never commit secrets, API keys, private URLs, tokens, or `.env` files. Use `.env.example` with
  placeholders and rotate any credential that was exposed.
- Validate and sanitize all external input at the system boundary; authorize every protected
  operation server-side.
- Use parameterized database queries / ORM APIs; never concatenate untrusted input into queries.
- Keep dependencies updated through Dependabot and review security advisories before merging.
- Add security headers, CORS restrictions, and rate limits where the platform supports them.
- Log security-relevant events without logging credentials or personal data.
- Follow `SECURITY.md` for vulnerability disclosure. Do not disclose issues publicly before a fix
  is released.
- Record security fixes in `CHANGELOG.md` under `Security` and update this page if policy changes.
