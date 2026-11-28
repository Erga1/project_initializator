# Architecture

## Principles

- **Layered and domain-oriented:** code is organized by feature/domain, with explicit shared
  infrastructure boundaries.
- **Inward dependencies:** UI/transport adapters depend on application logic, never the reverse.
- **Explicit boundaries:** cross-cutting concerns (configuration, errors, logging, validation)
  live in dedicated shared directories.
- **Testability:** business logic is independent of framework entry points.

## Layers

| Layer          | Typical location                                                | Responsibility                            |
| -------------- | --------------------------------------------------------------- | ----------------------------------------- |
| Entry point    | `src/main.*`, `src/app.*`, `src/app/` routes                    | Bootstrap, routing, middleware, shutdown  |
| Presentation   | `src/features/*/components`, `src/pages/`, `lib/*/presentation` | UI and request/response handling          |
| Application    | services, controllers, hooks, use cases                         | Orchestrate domain behavior               |
| Domain         | entities, types, repositories/interfaces                        | Business rules and vocabulary             |
| Infrastructure | `src/shared/`, `src/common/`, `src/lib/`, `prisma/`             | API clients, persistence, config, logging |

## Request flow

1. External request or user event enters through the framework entry point.
2. Middleware/guards validate input and attach context.
3. A controller/page/hook delegates to a service or use case.
4. The service uses domain interfaces and infrastructure adapters.
5. Errors are normalized by a central error handler/filter.

## Cross-cutting concerns

- **Configuration:** validated once at startup; see the template's `env` module.
- **Errors:** typed failures/exceptions mapped to stable external responses.
- **Logging:** structured, no secrets, correlation IDs where available.
- **Security:** input validation, auth guards, CORS, and security headers at the edges.

## Changing architecture

Add an ADR in `docs/team/decisions/`, update this page and `codebase-map.md`, and record the change
in `CHANGELOG.md`.
