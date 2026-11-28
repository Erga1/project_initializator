# Chore Workflow

Chores include dependency updates, tooling changes, refactoring with no behavior change, and
documentation maintenance.

1. **Scope.** Record the chore in `TASK.md` with acceptance criteria.
2. **Change.** Keep mechanical changes separate from behavioral changes.
3. **Verify.** Run linter, type check, tests, and `bash scripts/validate-docs.sh` when docs changed.
4. **Document.** Update `CHANGELOG.md` under `Changed`/`Security` as appropriate, update team docs
   for toolchain changes, and complete local handoff notes.
5. **Commit.** Use `chore:`, `refactor:`, `ci:`, or `docs:` as appropriate.
6. **Review.** Open a PR when the change affects shared tooling or security posture.
