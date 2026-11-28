# {{projectName}}

A {{languageName}} Next.js App Router application with validated environment configuration, a
feature-oriented source tree, a health endpoint, unit/integration tests, linting, formatting, Git
hooks, CI, Dependabot, security headers, and a hardened standalone production Docker image.

## Requirements

- Node.js 20.9 or newer
- {{pm}} (the examples below use {{pm}})

## Getting started

```sh
cp .env.example .env.local
{{pm}} install
{{pm}} run dev
```

Open http://localhost:3000. The health endpoint is available at http://localhost:3000/api/health.

## Environment configuration

`src/lib/env.*` is the single validation boundary for configuration and clearly separates
public client variables from server-only variables:

- `publicEnv` / `env` / `validatePublicEnv()` — safe for client and server. Only reads
  `NEXT_PUBLIC_*` values.
- `validateServerEnv()` — server-only. Reads `APP_ENV` and other server secrets. Never import it
  into client components.

Only variables prefixed with `NEXT_PUBLIC_` are exposed to the browser. Never put secrets in them.
Invalid values fail fast with a descriptive error.

## Structure

```
src/
├── app/                         # App Router routes
│   ├── (marketing)/about/       # /about route group
│   ├── (dashboard)/dashboard/   # /dashboard route group
│   ├── api/health/              # GET /api/health
│   ├── error.*                  # Route-level error boundary with reporting
│   ├── global-error.*           # Root error boundary with reporting
│   ├── layout.*                 # Root layout and shared shell
│   ├── loading.*                # Route-level loading state
│   ├── not-found.*              # 404 page
│   └── page.*                   # Home page
├── components/
│   ├── error-boundary.*         # Reusable client error boundary
│   ├── layout/                  # Header and footer
│   └── ui/                      # Button and card primitives
├── features/example/
│   ├── components/              # Feature UI
│   ├── hooks/                   # Feature state and effects
│   ├── services/                # Feature data access
│   └── types/                   # Feature-local types (TypeScript)
├── lib/
│   ├── api-client.*             # Fetch wrapper with normalized errors
│   ├── env.*                    # Validated public/server env config
│   ├── error-reporting.*        # Structured error reporting + correlation IDs
│   └── utils.*                  # Small pure helpers
└── types/                       # Shared types (TypeScript)
tests/
├── unit/                        # Pure-function and client tests
└── integration/                 # Route/payload tests
```

Features own their components, hooks, services, and types. Framework-agnostic helpers live in
`src/lib/`. Route groups organize URLs without adding path segments. The `@/*` path alias maps to
`src/*` in `jsconfig.json` / `tsconfig.json`.

## Error handling and observability

- `src/lib/error-reporting.*` provides `reportError()` and `createCorrelationId()` for structured
  error reports. Replace the console sink with your observability provider (Sentry, Datadog, OTEL).
- `src/components/error-boundary.*` is a reusable client error boundary that reports errors and
  shows a correlation ID.
- `src/app/error.*` and `src/app/global-error.*` integrate the same reporting hook.

## Security and accessibility

- Security headers are configured in `next.config.*`, including Content-Security-Policy,
  X-Frame-Options, X-Content-Type-Options, Referrer-Policy, and Permissions-Policy.
- The root layout includes semantic landmarks, a skip-to-content link, and visible focus styles.
- SEO/metadata is configured through the Next.js Metadata API.

## Verification

```sh
{{pm}} run lint
{{pm}} run format:check
{{pm}} run typecheck   # TypeScript variant only
{{pm}} test
{{pm}} run build
bash scripts/validate-docs.sh
```

Tests use Node's built-in test runner. Unit tests cover configuration and pure helpers; the
integration test calls the health route handler directly. Add tests beside `tests/unit/` and
`tests/integration/` and extend the `test` script if you add new files.

## Docker

```sh
docker build -t {{projectName}} .
docker run --rm -p 3000:3000 {{projectName}}
```

The image uses Next.js standalone output, runs as the unprivileged `node` user, and includes a
`HEALTHCHECK` against `/api/health`. The Dockerfile installs with npm so it also works when no
lockfile is present; adjust it if your team standardizes on another package manager.
