# {{projectName}}

A production-shaped React single-page application built with Vite in {{languageName}}. It ships
with a feature-sliced source tree, validated environment configuration, structured error reporting,
accessibility/SEO baselines, client-side routing, Vitest + Testing Library tests, linting/formatting,
Git hooks, CI, and a hardened production Nginx Docker image.

## Layout

| Path | Responsibility |
| --- | --- |
| `src/main.*` | Browser bootstrap only (mounts `<App />`). |
| `src/app/` | Application composition: providers and router. No business logic. |
| `src/pages/` | Route-level screens (`HomePage`, `NotFoundPage`). |
| `src/features/<feature>/` | Feature-owned components, hooks, API calls, and (TS) types. |
| `src/components/` | Reusable components, including the global error boundary. |
| `src/components/ui/` | Reusable presentational primitives. |
| `src/components/layout/` | App shell, header, and footer. |
| `src/lib/` | Cross-cutting adapters: API client, environment, error reporting, storage, utilities. |
| `src/styles/` | Design tokens and global styles. |
| `tests/` | Vitest + Testing Library specs. |
| `docs/team/`, `docs/local/` | Shared and local-only documentation (see `docs/README.md`). |

Imports use the `@/` alias (for example, `@/lib/env`), configured in `vite.config.*` and
`tsconfig*.json`. Feature code never imports from another feature's internals; export intentional
entry points from the feature's `index.*` instead.

## Environment configuration

`src/lib/env.*` is the single validation boundary for client configuration. It exposes
`publicEnv` / `env` and validates `VITE_*` variables with `import.meta.env`. Vite only exposes
`VITE_*` variables to browser code; never put secrets or credentials in them.

## Error handling and observability

- `src/lib/error-reporting.*` provides `reportError()` and `createCorrelationId()` for structured
  error reports with correlation IDs.
- `src/components/ErrorBoundary.*` is a global error boundary that reports errors and shows a
  correlation ID. Replace the console sink with your observability provider.

## Security, accessibility, and SEO

- `nginx.conf` sets security headers including Content-Security-Policy, X-Frame-Options,
  X-Content-Type-Options, Referrer-Policy, and Permissions-Policy.
- The app shell includes semantic landmarks, a skip-to-content link, visible focus styles, and
  keyboard-accessible navigation.
- `index.html` includes baseline SEO and social metadata tags.

## Development

```sh
{{pm}} install
cp .env.example .env.local
{{pm}} run dev
```

## Verification

```sh
{{pm}} run lint
{{pm}} run format:check
{{pm}} test
{{pm}} run build
bash scripts/validate-docs.sh
```

TypeScript projects also provide `{{pm}} run typecheck`, which runs as part of `build`.

## Docker

```sh
docker build -t {{projectName}} .
docker run --rm -p 8080:8080 {{projectName}}
```

The Nginx config runs as a non-root user on port 8080, serves static assets with long-lived caching,
sets security headers, and falls back to `index.html` for client-side routes. Point `VITE_API_URL`
at a reachable API before building the image.
