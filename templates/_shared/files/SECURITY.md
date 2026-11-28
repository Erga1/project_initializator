# Security Policy

## Supported versions

Security fixes are applied to the latest released version and the current default branch.

## Reporting a vulnerability

Please **do not open a public issue** for a security vulnerability. Report it privately to the
maintainers using the repository's private vulnerability reporting feature, or contact a CODEOWNER
directly.

Include:

- affected version or commit,
- reproduction steps and impact,
- any suspected root cause (without exposing secrets),
- whether the issue is being actively exploited.

You should receive an acknowledgement within a reasonable timeframe. We will coordinate a fix and
disclosure with you before making details public.

## Handling

- Rotate any exposed credentials immediately.
- Record security fixes in `CHANGELOG.md` under `Security`.
- Update `docs/team/conventions/security.md` when policy changes.
- Never include secrets in issues, changelogs, or `docs/team/` runbooks.
