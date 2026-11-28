# {{projectName}}

Production-style NestJS + Prisma backend for mobile clients. Includes versioned REST routes, JWT
access tokens, rotating single-use refresh tokens stored as hashes, device push-token registration,
structured JSON logs with correlation IDs, an RFC 7807-style error envelope, liveness/readiness
probes, graceful shutdown, an OpenAPI 3.1 contract, tests, hooks, CI, and Docker.

## Structure

```text
openapi/openapi.yaml        OpenAPI 3.1 API contract (static, no runtime dependency)
src/
  main.ts / app.module.ts   bootstrap and root module
  common/errors/            structured error envelope
  common/filters/           global exception filter
  common/interceptors/      request logging and response wrapping with requestId
  common/lifecycle/         SIGTERM/SIGINT graceful shutdown
  common/logger/            JSON logger and request context (AsyncLocalStorage)
  common/middleware/        X-Request-Id propagation
  config/                   env validation, auth config
  modules/auth/             auth service, controller, guard, decorator, DTOs, specs
  modules/users/            profile endpoints
  modules/devices/          device token endpoints
  modules/health/           health, liveness, readiness
  prisma/                   Prisma module/service
prisma/                     User, RefreshToken, DeviceToken schema and seed
test/                       e2e suite
```

## Development

```sh
cp .env.example .env
# replace JWT_ACCESS_SECRET with: openssl rand -base64 48
bash scripts/setup.sh
docker compose up -d postgres
{{pm}} install
{{pm}} run prisma:migrate
{{pm}} run prisma:seed
{{pm}} run start:dev
```

## Endpoints (prefix `/api/v1`)

| Method | Path              | Auth   | Purpose                                    |
| ------ | ----------------- | ------ | ------------------------------------------ |
| POST   | `/auth/register`  | none   | Create an account; returns both tokens     |
| POST   | `/auth/login`     | none   | Returns an access and refresh token        |
| POST   | `/auth/refresh`   | none   | Rotates a refresh token                    |
| POST   | `/auth/logout`    | none   | Revokes a refresh token                    |
| GET    | `/auth/me`        | Bearer | Current user                               |
| GET    | `/users/me`       | Bearer | Read profile                               |
| PATCH  | `/users/me`       | Bearer | Update profile                             |
| POST   | `/devices`        | Bearer | Register push token (`ios` / `android`)    |
| DELETE | `/devices/:token` | Bearer | Remove push token                          |

Unversioned probes: `/health`, `/health/live`, `/health/ready`. Readiness verifies PostgreSQL with
`SELECT 1` and returns 503 if it is unavailable; liveness never touches the database. Refresh tokens
are single-use and stored only as SHA-256 hashes; clients must keep them in secure storage such as
Keychain/Keystore.

Every response carries `X-Request-Id` (configurable via `REQUEST_ID_HEADER`). Supply your own header
to trace a mobile session end-to-end. Logs are newline-delimited JSON with a `requestId` field;
success bodies include `meta.requestId`, and errors use the shared envelope: `type`, `title`,
`status`, `code`, `message`, `requestId`, `timestamp`, and optional `details`.

On `SIGTERM`/`SIGINT` the app drains idle HTTP sockets, waits for in-flight requests (10s maximum),
and disconnects the Prisma pool before exiting.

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

Sending actual push notifications is intentionally out of scope: add a sender service for APNs,
FCM, or Expo once a provider is chosen.

## API contract (Swagger / OpenAPI)

`openapi/openapi.yaml` is the checked-in OpenAPI 3.1 contract covering `/auth`, `/users`, `/devices`,
and health probes. Update it alongside controller/DTO changes; no runtime dependency is added.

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

Protected operations declare `security: [{ bearerAuth: [] }]`. The scheme is HTTP bearer JWT using
the access token from `/auth/login` or `/auth/register`.

## Documentation

Start with `AGENTS.md`, `TASK.md`, `CHANGELOG.md`, and `docs/README.md`. Shared architectural
changes belong in `docs/team/`; local agent handoff notes belong in git-ignored `docs/local/`.

## Docker

The multi-stage `Dockerfile` generates the Prisma client, builds TypeScript, prunes dev dependencies,
and runs as the non-root `node` user on minimal Alpine with a `/health/live` `HEALTHCHECK`.

```sh
docker build -t {{projectName}} .
docker run --rm -p 3000:3000 --env-file .env {{projectName}}
```
