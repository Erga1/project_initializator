# Support

This page describes how to get help, what to expect from maintainers, and when to escalate.

## Supported versions

Support follows the version matrix in [`SECURITY.md`](SECURITY.md). The latest released version and
the current default branch receive fixes; older versions receive security fixes only while listed
there.

## Getting help

1. Search [`TASK.md`](TASK.md) and [`CHANGELOG.md`](CHANGELOG.md) for a known issue.
2. Open a question or bug report with the templates in `.github/ISSUE_TEMPLATE/` and include
   reproduction steps, version, and redacted logs.
3. Security vulnerabilities are **never** filed as public issues. Follow [`SECURITY.md`](SECURITY.md)
   for private disclosure.

## Issue triage expectations

- New issues are acknowledged within **2 business days** and labelled by the owning CODEOWNER.
- Severity is set from user impact; security severity follows the CVSS SLAs in `SECURITY.md`.
- Reproducible defects are linked to an item in `TASK.md` with an owner and acceptance criteria.
- Issues without reproduction details may be closed as "needs more information" after 10 business
  days; reopen them with the missing evidence.

## Escalation paths

| Situation                           | First contact                          | Escalate after                        |
| ----------------------------------- | -------------------------------------- | ------------------------------------- |
| Usage question or documentation gap | Issue using the question/bug template | 5 business days without a response    |
| Production incident (SEV1–SEV2)     | Service owner named in CODEOWNERS     | Immediately to the service owner      |
| Suspected credential exposure       | Security contact in `SECURITY.md`      | Immediately; rotate credentials first |
| Unresolved security report          | PGP-encrypted contact in `SECURITY.md` | Follow the disclosure timeline there  |
| Blocked pull request or review      | CODEOWNER for the affected path        | 2 business days past the review SLA   |

## Communication channels

- **Issues and pull requests** — the durable record for decisions, reviews, and acceptance criteria.
- **`docs/local/agent-context/`** — private, git-ignored working notes for humans and agents.
- **Incident channel** — named by the service owner; never paste secrets there.

Replace owner names, channel links, and contact addresses with real project values before release.
