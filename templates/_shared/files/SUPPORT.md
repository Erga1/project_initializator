# Support

This page describes how to get help, what to expect from maintainers, and when to escalate.

## Supported versions

Support follows the version matrix in [`SECURITY.md`](SECURITY.md). The latest released version and
the current default branch receive fixes; older versions receive security fixes only while listed
there.

## Getting help

1. Search [`TASK.md`](TASK.md), [`CHANGELOG.md`](CHANGELOG.md), and `docs/team/solutions/` for a
   known issue or reusable fix.
2. Check the relevant runbook in `docs/team/runbooks/` for operational problems.
3. Open a question or bug report with the templates in `.github/ISSUE_TEMPLATE/` and include
   reproduction steps, version, and redacted logs.
4. Security vulnerabilities are **never** filed as public issues. Follow [`SECURITY.md`](SECURITY.md)
   for private disclosure.

## Issue triage expectations

- New issues are acknowledged within **2 business days** and labelled by the owning CODEOWNER.
- Severity is set from user impact; security severity follows the CVSS SLAs in `SECURITY.md`.
- Reproducible defects are linked to an item in `TASK.md` with an owner and acceptance criteria.
- Issues without reproduction details may be closed as "needs more information" after 10 business
  days; reopen them with the missing evidence.
- Fix priority is set by severity, release impact, and available maintainers, not by issue age.

## Escalation paths

| Situation                           | First contact                          | Escalate after                        |
| ----------------------------------- | -------------------------------------- | ------------------------------------- |
| Usage question or documentation gap | Issue using the question/bug template | 5 business days without a response    |
| Production incident (SEV1–SEV2)     | On-call owner in `docs/team/runbooks/` | Immediately to the service owner      |
| Suspected credential exposure       | Security contact in `SECURITY.md`      | Immediately; rotate credentials first |
| Unresolved security report          | PGP-encrypted contact in `SECURITY.md` | Follow the disclosure timeline there  |
| Blocked pull request or review      | CODEOWNER for the affected path        | 2 business days past the review SLA   |

## Team communication channels

- **Issues and pull requests** — the durable record for decisions, reviews, and acceptance criteria.
- **`docs/team/`** — shared engineering knowledge and operational procedures.
- **`docs/local/agent-context/`** — private, git-ignored working notes for humans and agents.
- **Incident channel** — named in `docs/team/runbooks/incident-response.md`; never paste secrets.

Replace owner names, channel links, and contact addresses with real project values before release.
