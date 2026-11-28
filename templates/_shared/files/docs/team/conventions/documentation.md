# Documentation Conventions

- Markdown is the documentation format. Use descriptive headings and short paragraphs.
- Shared knowledge belongs in `docs/team/`; local-only notes belong in `docs/local/`.
- Every meaningful change updates `TASK.md` and `CHANGELOG.md`. Architecture, API, or operational
  changes also update the relevant `docs/team/` page.
- New decisions use an ADR from `docs/team/templates/decision.md` with a sequential number.
- New modules use `docs/team/templates/module.md`; new solutions use
  `docs/team/templates/solution.md`.
- Link to related documents with relative links so `scripts/validate-docs.sh` can verify them.
- Never document secrets; document the environment variable **name** and purpose only.
- Keep `docs/local/README.md` and `.gitkeep` tracked; other local files stay ignored.
