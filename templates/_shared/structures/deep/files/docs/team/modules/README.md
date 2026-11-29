# Module Documentation

Each feature or module gets one page. Copy `_template.md` (or `../templates/module.md`) and keep it
next to the documentation index for the module.

## Index

| Module  | Purpose                                     | Owner | Status  |
| ------- | ------------------------------------------- | ----- | ------- |
| Example | Replace with the first implemented feature. | TBD   | Planned |

## Rules

- Document public behavior, boundaries, dependencies, error handling, and test strategy.
- Include a real `- Code: \`src/path/\`` metadata line naming the source directory the module owns.
  `scripts/check-docs.sh` warns when staged files under that path are committed without updating the
  module page.
- Update the module page in the same commit as behavior changes.
- Link the module page from `../project/codebase-map.md` once the module exists.
- Keep placeholders out of shared docs: `STRICT=1 sh scripts/validate-docs.sh` fails on unfilled
  double-curly-brace slots under `docs/team/`.
