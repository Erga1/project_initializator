# Bugfix Workflow

1. **Reproduce.** Record steps, expected vs. actual behavior, and environment (no secrets).
2. **Claim.** Add or update the task in `TASK.md` and set an owner.
3. **Diagnose.** Find the root cause; document reusable findings with
   `docs/team/templates/solution.md`.
4. **Fix minimally.** Change the smallest correct surface and add a regression test.
5. **Verify.** Run the full check suite and reproduce the original failure path.
6. **Document.** Update `TASK.md`, `CHANGELOG.md` (`Fixed` or `Security`), and affected team docs;
   write local handoff notes.
7. **Commit and review.** Use `fix(scope): summary`; open a PR and verify CI.
