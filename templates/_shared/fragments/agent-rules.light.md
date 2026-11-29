This file is the single source of truth for humans and AI agents in this lightweight repository.
Tool-specific entry points are intentionally omitted; `AGENTS.md` is the only rulebook.

## 1. Scope and authority

- Treat `AGENTS.md` as binding project policy. Read it before making changes.
- Respect repository boundaries; do not edit generated artifacts or lockfiles without a clear task.
- Never commit secrets, credentials, `.env` files, or machine-specific paths. Use `.env.example`
  with placeholder values instead.
- Never rewrite history or force-push without explicit human approval.
- For security, legal, or support questions, read `SECURITY.md`, `NOTICE`, and `SUPPORT.md`.

## 2. Code style and quality

- Follow the formatter and linter configuration at the repository root.
- Make the smallest coherent change; do not reformat unrelated code or add speculative abstractions.
- Prefer explicit interfaces, descriptive names, and pure functions where practical.
- Handle errors deliberately. Never silently swallow failures or log secrets.

## 3. Testing and verification

- Add or update tests for every behavior change.
- Before concluding work, run the applicable checks: formatter, linter, type check, build, and tests
  with coverage. Report exactly what was run and its result.
- Run `STRICT=1 sh scripts/validate-docs.sh` before a pull request and `sh scripts/check-docs.sh`
  when source files changed. Use `MAIN=1 sh scripts/validate-docs.sh` for changes targeting `main`.
- All repository scripts are strict POSIX `/bin/sh`; invoke them with `sh`, not Bash-only syntax.
- If a check cannot run in this environment, say so explicitly; never claim it passed.

## 4. Security

- Validate external input at system boundaries and keep secrets in environment variables.
- Report vulnerabilities through `SECURITY.md`; never disclose them in public issues or changelogs.

## 5. Git, commits, and updates

- Use Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`, `refactor:`, `test:`, `ci:`, `perf:`,
  `build:`) with optional scopes, and branches prefixed `feat/`, `fix/`, `chore/`, or `hotfix/`.
- Update `TASK.md` and `CHANGELOG.md` for every meaningful change.
- Keep session notes in `docs/local/agent-context/` (git-ignored); never stage them on `main`.
- Run `sh scripts/resume.sh` when returning to a branch and finish with a concise summary of what
  changed, what was verified, and the next concrete step.
