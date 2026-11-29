## Summary

What changed and why? Link the `TASK.md` item and its acceptance criteria.

## Verification

| Command                                | Result |
| -------------------------------------- | ------ |
| lint                                   |        |
| format check                           |        |
| type check                             |        |
| build                                  |        |
| tests with coverage                    |        |
| `STRICT=1 sh scripts/validate-docs.sh` |        |
| `sh scripts/check-docs.sh`             |        |

## Impact

- **Security impact:** none / describe threat model, credentials, or data handling changes.
- **Breaking changes:** none / describe migration steps.
- **Rollback plan:** how to revert (release, feature flag, or data migration).
- **Test coverage:** what was added and what remains uncovered.

## Checklist

- [ ] Tests added or updated and passing with coverage
- [ ] Lint, type check, and build pass
- [ ] `TASK.md` and `CHANGELOG.md` updated
- [ ] Local agent handoff notes updated (local only, not committed)
- [ ] Conventional Commit title used; commits signed off (DCO/CLA)
- [ ] No secrets, credentials, or unrelated changes included
- [ ] Security impact and rollback plan reviewed by a CODEOWNER
