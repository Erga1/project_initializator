# {{projectName}}

A production-shaped React single-page application built with Vite in {{languageName}}. It ships
with a feature-sliced source tree, validated environment configuration, a small API client,
client-side routing, Vitest + Testing Library tests, linting/formatting, Git hooks, CI, and a
production Nginx Docker image.

## Layout

| Path | Responsibility |
| --- | --- |
| `src/main.*` | Browser bootstrap only (mounts `<App />`). |
| `src/app/` | Application composition: providers and router. No business logic. |
| `src/pages/` | Route-level screens (`HomePage`, `NotFoundPage`). |
| `src/features/<feature>/` | Feature-owned components, hooks, API calls, and (TS) types. |
| `src/components/ui/` | Reusable presentational primitives. |
| `src/components/layout/` | App shell, header, and footer. |
| `src/lib/` | Cross-cutting adapters: API client, environment, storage, utilities. |
| `src/styles/` | Design tokens and global styles. |
| `tests/` | Vitest + Testing Library specs. |
| `docs/team/`, `docs/local/` | Shared and local-only documentation (see `docs/README.md`). |

Imports use the `@/` alias (for example, `@/lib/env`), configured in `vite.config.*` and
`tsconfig*.json`. Feature code never imports from another feature's internals; export intentional
entry points from the feature's `index.*` instead.

## Development

```sh
{{pm}} install
cp .env.example .env.local
{{pm}} run dev
```

Only variables prefixed with `VITE_` are exposed to browser code by Vite. Never put secrets in them.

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
docker run --rm -p 8080:80 {{projectName}}
```

The Nginx config serves static assets with long-lived caching and falls back to `index.html` for
client-side routes. Point `VITE_API_URL` at a reachable API before building the image.
