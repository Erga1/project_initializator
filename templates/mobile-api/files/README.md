# {{projectName}}

Production-style NestJS + Prisma backend for mobile clients. Includes versioned REST routes, JWT
access tokens, rotating single-use refresh tokens stored as hashes, device push-token registration,
typed Prisma schema, validation/filtering/interceptors, unit and e2e tests, hooks, CI, and Docker.

## Structure

```text
src/
  main.ts / app.module.ts      bootstrap and root module
  common/                      filters, DTOs, interceptors
  config/                      env validation, auth config
  modules/auth/                auth service, controller, guard, decorator, DTOs, specs
  modules/users/               profile endpoints
  modules/devices/             device token endpoints
  modules/health/              health endpoint
  prisma/                      Prisma module/service
prisma/                        User, RefreshToken, DeviceToken schema and seed
test/                          e2e suite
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

Health is available at `/health`. Refresh tokens are single-use and stored only as SHA-256 hashes;
clients must keep them in secure storage such as Keychain/Keystore.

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

Sending actual push notifications is intentionally out of scope: add a sender service for APNs,
FCM, or Expo once a provider is chosen.

## Documentation

Start with `AGENTS.md`, `TASK.md`, `CHANGELOG.md`, and `docs/README.md`. Shared architectural
changes belong in `docs/team/`; local agent handoff notes belong in git-ignored `docs/local/`.

## Docker

```sh
docker build -t {{projectName}} .
docker run --rm -p 3000:3000 --env-file .env {{projectName}}
```
