# Documentation Conventions

- Markdown is the documentation format. Use descriptive headings and short paragraphs.
- Shared knowledge belongs in `docs/team/`; local-only notes belong in `docs/local/`.
- Every meaningful change updates `TASK.md` and `CHANGELOG.md`. Architecture, API, security, or
  operational changes also update the relevant `docs/team/` page.
- New decisions use an ADR from `../templates/decision.md` with a sequential number.
- New modules use `../templates/module.md` (or `../modules/_template.md`) with a real
  `- Code: \`src/path/\`` line; new solutions use `../templates/solution.md`.
- Link to related documents with relative links so `scripts/validate-docs.sh` can verify them.
- Never document secrets; document the environment variable **name** and purpose only.
- Keep `docs/local/README.md` and `.gitkeep` tracked; other local files stay ignored, and
  `MAIN=1 sh scripts/validate-docs.sh` blocks them from `main`.
- Replace template slots with real values: unfilled double-curly-brace placeholders under
  `docs/team/` fail `STRICT=1 sh scripts/validate-docs.sh`.
- Keep `AGENTS.md` at or below 150 lines; deep detail belongs in these conventions and in
  `../workflows/`.
- Update `../project/sla-and-nfrs.md` when targets change and `../decisions/` when a new baseline is
  adopted.
