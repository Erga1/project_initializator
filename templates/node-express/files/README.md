# {{projectName}}

A production-style Express REST API in {{languageName}}, organized into routes, controllers,
services, repositories, middleware, and shared utilities. Includes strict environment validation,
centralized RFC 7807-style errors, structured JSON logs with correlation IDs, liveness/readiness
probes, tests, hooks, CI, and a hardened multi-stage container.

## Structure

```text
openapi/openapi.yaml        OpenAPI 3.1 API contract (static, no runtime dependency)
src/
  server.*                 HTTP bootstrap and graceful shutdown
  app.*                    Express assembly and middleware pipeline
  config/env.*             validated environment configuration
  middleware/              error, 404, request context, logging, validation
  modules/health/          health, liveness, readiness routes
  modules/users/           users route, controller, service, repository, schema
  shared/errors/           typed errors and structured error envelope
  shared/utils/            logger, async handler, request context (AsyncLocalStorage)
tests/                     health and users tests
```

## Development

```sh
cp .env.example .env
{{pm}} install
bash scripts/setup.sh
{{pm}} run dev
```

Endpoints: `GET /health`, `GET /health/live`, `GET /health/ready`, `GET /users/:id`, `POST /users`.

Every response carries `X-Request-Id`. Send your own `X-Request-Id` header to trace a request across
clients, proxies, and logs; it is echoed back and included in every JSON log line and error body.
Errors use a single envelope: `type`, `title`, `status`, `code`, `message`, `requestId`, `timestamp`,
and optional `details`.

On `SIGTERM`/`SIGINT` the server stops accepting connections, drains idle keep-alive sockets, waits
for in-flight requests (10s maximum), then exits. Use `/health/live` for process liveness and
`/health/ready` for traffic readiness in Kubernetes or Compose.

## Verification

```sh
{{pm}} test
{{pm}} run lint
{{pm}} run format:check
bash scripts/validate-docs.sh
```

## API contract (Swagger / OpenAPI)

`openapi/openapi.yaml` is an OpenAPI 3.1 document checked into Git. It is the source of truth for
`{{projectName}}`; keep it in the same pull request as route or schema changes. No runtime package
is required to serve or generate it.

Inspect or render it locally with any of these options:

```sh
# Preview in a browser (installs the tool on demand; no project dependency added)
npx @redocly/cli preview openapi/openapi.yaml

# Validate the contract
npx @redocly/cli lint openapi/openapi.yaml

# Serve a containerized Swagger UI
docker run --rm -p 8080:8080 \
  -v "$PWD/openapi:/usr/share/nginx/html/openapi:ro" \
  swaggerapi/swagger-ui:latest \
  SWAGGER_JSON=/usr/share/nginx/html/openapi/openapi.yaml
```

The contract documents the `bearerAuth` HTTP bearer scheme, reusable `ErrorResponse`, health, and
users schemas. The Express template does not enforce bearer auth yet; wire in a guard and add
`security: [{ bearerAuth: [] }]` to protected operations when you do.

## Documentation

Start with `AGENTS.md`, `TASK.md`, `CHANGELOG.md`, and `docs/README.md`. Shared architectural
changes belong in `docs/team/`; local handoff notes belong in git-ignored `docs/local/`.

## Docker

The multi-stage `Dockerfile` builds (TypeScript) or prunes dev dependencies (JavaScript), then runs
as the non-root `node` user on a minimal Alpine image with a `/health/live` `HEALTHCHECK`.

```sh
docker build -t {{projectName}} .
docker run --rm -p 3000:3000 --env-file .env {{projectName}}
```
