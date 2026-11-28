# {{projectName}}

A {{languageName}} Next.js App Router application with validated environment configuration, a
feature-oriented source tree, a health endpoint, unit/integration tests, linting, formatting, Git
hooks, CI, Dependabot, security headers, and a standalone production Docker image.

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

Only variables prefixed with `NEXT_PUBLIC_` are exposed to the browser. Never put secrets in them.
`src/lib/env.js` is the single validation boundary for configuration; invalid values fail fast with
a descriptive error.

## Structure

```
src/
├── app/                         # App Router routes
│   ├── (marketing)/about/       # /about route group
│   ├── (dashboard)/dashboard/   # /dashboard route group
│   ├── api/health/              # GET /api/health
│   ├── error.*                  # Route-level error boundary
│   ├── layout.*                 # Root layout and shared shell
│   ├── loading.*                # Route-level loading state
│   ├── not-found.*              # 404 page
│   └── page.*                   # Home page
├── components/
│   ├── layout/                  # Header and footer
│   └── ui/                      # Button and card primitives
├── features/example/
│   ├── components/              # Feature UI
│   ├── hooks/                   # Feature state and effects
│   ├── services/                # Feature data access
│   └── types/                   # Feature-local types (TypeScript)
├── lib/
│   ├── api-client.*             # Fetch wrapper with normalized errors
│   ├── env.*                    # Validated environment config
│   └── utils.*                  # Small pure helpers
└── types/                       # Shared types (TypeScript)
tests/
├── unit/                        # Pure-function and client tests
└── integration/                 # Route/payload tests
```

Features own their components, hooks, services, and types. Framework-agnostic helpers live in
`src/lib/`. Route groups organize URLs without adding path segments. The `@/*` path alias maps to
`src/*` in `jsconfig.json` / `tsconfig.json`.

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

The image uses Next.js standalone output and runs as the unprivileged `node` user. The Dockerfile
installs with npm so it also works when no lockfile is present; adjust it if your team standardizes
on another package manager.

Basic security headers are set in the Next.js config. A strict Content-Security-Policy needs
per-request nonces in Next.js, so add one deliberately once you know which scripts and origins your
app uses.
