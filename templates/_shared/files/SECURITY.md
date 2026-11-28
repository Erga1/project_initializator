# Security Policy

## Supported versions

Security fixes are applied to the latest released version and the current default branch. Older
versions receive critical fixes only while listed below.

| Version                 | Supported     | Notes                                     |
| ----------------------- | ------------- | ----------------------------------------- |
| Latest                  | Yes           | Full fixes and security updates           |
| Default branch (`main`) | Yes           | Full fixes; CI and SBOM run on every push |
| Previous major          | Critical only | Upgrade guidance provided with the fix    |
| Older                   | No            | Upgrade to a supported version            |

Replace this matrix with explicit version numbers before the first release.

## Reporting a vulnerability

Please **do not open a public issue** for a security vulnerability. Use one of these private paths:

1. GitHub private vulnerability reporting (Security → Report a vulnerability), if enabled.
2. Email `security@example.com`.
3. For sensitive or large reports, request the maintainer's PGP public key from
   `security@example.com` and send an encrypted message. Verify the fingerprint out of band before
   trusting the key; publish the current fingerprint in the repository's security contact page.
4. If the vulnerability involves an exposed credential, rotate first, then report; include the
   rotation time but never the secret value.

Include:

- affected version or commit,
- reproduction steps and impact,
- suspected root cause (without exposing secrets),
- CVSS v3.1 vector if known,
- whether the issue is being actively exploited.

## Severity levels and response SLAs

Severity is based on CVSS v3.1 base score; the highest applicable score wins.

| Severity | CVSS     | Acknowledgement  | Fix target           | Disclosure                 |
| -------- | -------- | ---------------- | -------------------- | -------------------------- |
| Critical | 9.0–10.0 | 24 hours         | 72 hours             | Coordinated within 7 days  |
| High     | 7.0–8.9  | 2 business days  | 14 days              | Coordinated within 30 days |
| Medium   | 4.0–6.9  | 5 business days  | 30 days              | With next release          |
| Low      | 0.1–3.9  | 10 business days | Best effort, 90 days | With next release          |

If a fix will miss the target, the maintainer must send an interim update with a new date. Critical
findings activate the incident path in `docs/team/runbooks/incident-response.md`.

## Disclosure workflow

1. Acknowledge the report privately and assign a CVSS severity and owner.
2. Reproduce and contain; rotate affected credentials using
   `docs/team/runbooks/secret-rotation.md`.
3. Develop and test the fix in a private branch; do not mention details in public issues.
4. Prepare a `CHANGELOG.md` entry under `Security` and coordinate a release with the reporter.
5. Publish the fix, tag the release, and then disclose details with credit if the reporter agrees.

## Handling

- Rotate any exposed credentials immediately.
- Record security fixes in `CHANGELOG.md` under `Security`.
- Update `docs/team/conventions/security.md` when policy changes.
- Never include secrets in issues, changelogs, or `docs/team/` runbooks.
- CI audits dependencies, scans for secrets, and generates an SBOM; see
  `.github/workflows/security.yml`.
