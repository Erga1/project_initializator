# {{projectName}}

A modular NestJS + Prisma REST API with PostgreSQL. Includes validated configuration, structured
JSON logging with correlation IDs, an RFC 7807-style error envelope, liveness/readiness probes,
graceful shutdown, an OpenAPI 3.1 contract, tests, hooks, CI, and Docker/Compose support.

## Structure

```text
openapi/openapi.yaml        OpenAPI 3.1 API contract (static, no runtime dependency)
src/
  main.ts                   bootstrap, middleware, versioning, shutdown
  app.module.ts             root module assembly
  common/errors/            structured error envelope
  common/filters/           global exception filter
  common/interceptors/      structured request logging
  common/lifecycle/         SIGTERM/SIGINT graceful shutdown
  common/logger/            JSON logger and request context (AsyncLocalStorage)
  common/middleware/        X-Request-Id propagation
  config/                   env validation and app config
  modules/health/           health, liveness, readiness
  modules/users/            users module with DTOs and specs
  prisma/                   Prisma module and service
prisma/                     schema and seed
test/                       e2e suite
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

API routes are served at `/api/v1/users`; health is available at `/health`, `/health/live`, and
`/health/ready`. Readiness runs `SELECT 1` against PostgreSQL and returns 503 when the database is
unreachable; liveness never touches the database.

Every response carries `X-Request-Id` (or your configured `REQUEST_ID_HEADER`). Pass your own value
to correlate client, proxy, and server logs. Logs are newline-delimited JSON with `level`, `time`,
`event`, `requestId`, and typed metadata. Errors use one envelope: `type`, `title`, `status`, `code`,
`message`, `requestId`, `timestamp`, and optional `details`.

On `SIGTERM`/`SIGINT` the app stops accepting connections, drains idle HTTP sockets, waits for
in-flight requests (10s maximum), and calls `app.close()`, which disconnects the Prisma pool via
`onModuleDestroy`.

## Verification

```sh
{{pm}} test
{{pm}} run test:cov
{{pm}} run test:e2e
{{pm}} run lint
{{pm}} run format:check
{{pm}} run typecheck
{{pm}} run build
bash scripts/validate-docs.sh
```

## API contract (Swagger / OpenAPI)

`openapi/openapi.yaml` is the checked-in OpenAPI 3.1 contract for this service. Update it in the
same change as any controller, DTO, or error-envelope modification. No runtime dependency is added.

```sh
# Interactive preview
npx @redocly/cli preview openapi/openapi.yaml

# Lint / validate the contract
npx @redocly/cli lint openapi/openapi.yaml

# Swagger UI in a container
docker run --rm -p 8080:8080 \
  -v "$PWD/openapi:/usr/share/nginx/html/openapi:ro" \
  swaggerapi/swagger-ui:latest \
  SWAGGER_JSON=/usr/share/nginx/html/openapi/openapi.yaml
```

The document includes a reusable `bearerAuth` security scheme and the shared `ErrorResponse` schema.
This template does not enforce bearer auth; add a guard and `security: [{ bearerAuth: [] }]` to
protected operations when you enable it.

## Documentation

Start with `AGENTS.md`, `TASK.md`, `CHANGELOG.md`, and `docs/README.md`. Shared architectural
changes belong in `docs/team/`; local agent handoff notes belong in git-ignored `docs/local/`.

## Docker

The multi-stage `Dockerfile` generates the Prisma client, builds TypeScript, prunes dev dependencies,
and runs the API as the non-root `node` user on minimal Alpine with a `/health/live` `HEALTHCHECK`.

```sh
docker build -t {{projectName}} .
docker run --rm -p 3000:3000 --env-file .env {{projectName}}
```
