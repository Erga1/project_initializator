# {{projectName}}

A production-style Express REST API in {{languageName}}, organized into routes, controllers,
services, repositories, middleware, and shared utilities. Includes strict environment validation,
centralized errors, request logging, health and users modules, tests, hooks, CI, and Docker.

## Structure

```text
src/
  server.*                 HTTP bootstrap and graceful shutdown
  app.*                    Express assembly and middleware pipeline
  config/env.*             validated environment configuration
  middleware/              error, 404, logging, and validation middleware
  modules/health/          health route, controller, service
  modules/users/           users route, controller, service, repository, schema
  shared/                  typed errors and utilities
tests/                     health and users tests
```

## Development

```sh
cp .env.example .env
{{pm}} install
bash scripts/setup.sh
{{pm}} run dev
```

Endpoints: `GET /health`, `GET /users/:id`, `POST /users`.

## Verification

```sh
{{pm}} test
{{pm}} run lint
{{pm}} run format:check
bash scripts/validate-docs.sh
```

## Documentation

Start with `AGENTS.md`, `TASK.md`, `CHANGELOG.md`, and `docs/README.md`. Shared architectural
changes belong in `docs/team/`; local handoff notes belong in git-ignored `docs/local/`.

## Docker

```sh
docker build -t {{projectName}} .
docker run --rm -p 3000:3000 --env-file .env {{projectName}}
```
