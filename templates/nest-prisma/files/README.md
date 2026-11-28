# {{projectName}}

A modular NestJS + Prisma REST API with PostgreSQL. Includes validated configuration, global
validation/filtering/logging, API prefix and versioning, graceful shutdown, health and users
modules, unit/e2e tests, repository hooks, CI, and Docker/Compose support.

## Structure

```text
src/
  main.ts               bootstrap, middleware, versioning, shutdown
  app.module.ts         root module assembly
  common/               filters, interceptors, DTOs, decorators
  config/               env validation and app config
  modules/health/       health module
  modules/users/        users module with DTOs and specs
  prisma/               Prisma module and service
prisma/                 schema and seed
test/                   e2e suite
```

## Development

```sh
cp .env.example .env
{{pm}} install
bash scripts/setup.sh
{{pm}} run prisma:generate
docker compose up -d postgres
{{pm}} run prisma:migrate
{{pm}} run prisma:seed
{{pm}} run start:dev
```

API routes are served at `/api/v1/users`; health is available at `/health`.

## Verification

```sh
{{pm}} test
{{pm}} run test:e2e
{{pm}} run lint
{{pm}} run format:check
{{pm}} run typecheck
{{pm}} run build
bash scripts/validate-docs.sh
```

## Documentation

Start with `AGENTS.md`, `TASK.md`, `CHANGELOG.md`, and `docs/README.md`. Shared architectural
changes belong in `docs/team/`; local agent handoff notes belong in git-ignored `docs/local/`.

## Docker

```sh
docker build -t {{projectName}} .
docker run --rm -p 3000:3000 --env-file .env {{projectName}}
```
