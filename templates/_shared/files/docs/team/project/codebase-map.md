# Codebase Map

Use this map to find the right place for new code. Replace the example paths with the concrete
layout of the selected template once the first feature lands.

| Path                             | Contains                                                              | Do not put here                                 |
| -------------------------------- | --------------------------------------------------------------------- | ----------------------------------------------- |
| `src/app/`                       | App router / root layout and routes                                   | Business logic                                  |
| `src/features/<feature>/`        | Feature-owned components, hooks, services, types                      | Unrelated features                              |
| `src/shared/` or `src/common/`   | Reusable primitives, errors, utilities                                | Feature-specific rules                          |
| `src/config/` or `src/lib/env.*` | Validated environment configuration                                   | Secrets or raw env access scattered across code |
| `src/modules/`                   | Backend feature modules (routes, controllers, services, repositories) | UI components                                   |
| `prisma/`                        | Schema, migrations, seed data                                         | Application services                            |
| `test/`, `tests/`, `__tests__/`  | Automated tests                                                       | Production code                                 |
| `docs/team/`                     | Shared, tracked documentation                                         | Personal notes                                  |
| `docs/local/`                    | Local-only notes and agent state                                      | Shared decisions                                |
| `scripts/`, `.githooks/`         | Automation and repository enforcement                                 | Application code                                |

## Adding a new feature

1. Create a feature/module directory following `docs/team/modules/module-name.md`.
2. Keep feature code inside its boundary; expose only intentional public entry points.
3. Add tests beside the feature or in the organized test directory.
4. Update this map, `domain-model.md` if concepts changed, and `CHANGELOG.md`.
