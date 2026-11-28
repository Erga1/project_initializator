# Module: <module name>

- **Owner:** <team or role>
- **Status:** Planned | Active | Deprecated
- Code: `src/shared/`
- **Last reviewed:** YYYY-MM-DD

## Purpose

What capability does this module provide, to whom, and why does it exist?

## Public interface

| Export / route | Input | Output | Errors |
| -------------- | ----- | ------ | ------ |
| ...            | ...   | ...    | ...    |

## Dependencies

- Internal modules: ...
- External integrations: link `../project/integrations.md`.

## Data and state

Entities, ownership, lifecycle, and persistence. Link `../project/domain-model.md` where relevant.

## Error handling

Expected failures, stable error codes, and caller responsibilities.

## Observability

Log events, metrics, and request/correlation ID handling. Follow
`../conventions/observability.md`.

## Testing

Unit, integration, and end-to-end coverage, plus how to run each suite.

## Change log references

Link the relevant `CHANGELOG.md` entries here.

> `scripts/check-docs.sh` reads the `- Code: \`path/\`` metadata above. When staged source files live
> under that path, this page must be updated in the same commit. Copy this file to describe a real
> module and narrow the path to the directory that module owns, for example `src/users/`.
