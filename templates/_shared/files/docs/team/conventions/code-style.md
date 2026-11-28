# Code Style

- Follow the root formatter/linter configuration (`.editorconfig`, `.prettierrc.json`, ESLint or
  the language-specific analyzer). Never disable a rule without a comment explaining why.
- Use two-space indentation, UTF-8, LF line endings, and a final newline.
- Prefer small files with one clear responsibility and named exports.
- Use descriptive names; avoid abbreviations except domain-standard terms.
- Keep functions short and pure where practical; inject I/O dependencies.
- Handle `null`/`undefined` and error paths explicitly.
- Do not commit commented-out code, debug statements, or generated artifacts.
- Run the formatter and linter before committing; fix all warnings introduced by your change.
