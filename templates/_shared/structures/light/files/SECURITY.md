# Security Policy

## Supported versions

Security fixes are applied to the latest released version and the current default branch. Older
versions receive critical fixes only while listed below.

| Version                 | Supported     | Notes                                      |
| ----------------------- | ------------- | ------------------------------------------ |
| Latest                  | Yes           | Full fixes and security updates            |
| Default branch (`main`) | Yes           | Full fixes; CI runs on every push          |
| Previous major          | Critical only | Upgrade guidance provided with the fix     |
| Older                   | No            | Upgrade to a supported version             |

Replace this matrix with explicit version numbers before the first release.

## Reporting a vulnerability

Do **not** open a public issue for a security vulnerability. Use GitHub private vulnerability
reporting if enabled, or email `security@example.com`. For sensitive reports, request the
maintainer's PGP key and verify its fingerprint out of band. If a credential was exposed, rotate it
first and report the rotation time, never the secret value.

Include the affected version or commit, reproduction steps and impact, suspected root cause, a CVSS
v3.1 vector if known, and whether exploitation is active.

## Severity levels and response SLAs

Severity is based on CVSS v3.1 base score; the highest applicable score wins.

| Severity | CVSS     | Acknowledgement  | Fix target           | Disclosure                 |
| -------- | -------- | ---------------- | -------------------- | -------------------------- |
| Critical | 9.0–10.0 | 24 hours         | 72 hours             | Coordinated within 7 days  |
| High     | 7.0–8.9  | 2 business days  | 14 days              | Coordinated within 30 days |
| Medium   | 4.0–6.9  | 5 business days  | 30 days              | With next release          |
| Low      | 0.1–3.9  | 10 business days | Best effort, 90 days | With next release          |

If a fix will miss its target, send an interim update with a new date.

## Handling

- Acknowledge privately, assign an owner and severity, reproduce, contain, and rotate any exposed
  credentials immediately.
- Develop and test the fix in a private branch; do not discuss details in public issues.
- Record the fix in `CHANGELOG.md` under `Security`, release it, then coordinate disclosure.
- CI audits dependencies and scans for secrets; see `.github/workflows/security.yml`.
