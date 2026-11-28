# Feature Workflow

1. **Pick up work.** Claim or create an item in `TASK.md` with owner and acceptance criteria.
2. **Design.** For architectural changes, write an ADR from `docs/team/templates/decision.md`.
3. **Implement.** Follow layer boundaries in `docs/team/project/architecture.md`; add a module page
   from `docs/team/templates/module.md` for new features.
4. **Test.** Add unit and integration tests; run formatter, linter, type check, build, and tests.
5. **Document.** Update `TASK.md`, `CHANGELOG.md`, `docs/team/`, and local agent handoff notes.
6. **Commit.** Use `feat(scope): summary`; hooks validate the message and docs.
7. **Review.** Open a PR with `.github/PULL_REQUEST_TEMPLATE.md` and respond to feedback.
8. **Finish.** Mark the task complete in `TASK.md` with a `CHANGELOG.md` reference; verify CI.
