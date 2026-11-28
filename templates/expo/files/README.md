# {{projectName}}

A production-shaped React Native app built with Expo Router and {{languageName}}. It runs on iOS, Android, and the web, and ships with feature boundaries, a typed API layer, validated public environment config, tests, linting, formatting, Git hooks, CI, and Dependabot.

## Quick start

```sh
cp .env.example .env
{{pm}} install
{{pm}} run start
```

Press `i` for the iOS simulator, `a` for an Android emulator, or scan the QR code with Expo Go. Routes are file-based and live in `src/app`.

## Architecture

```
src/
  app/                    Expo Router routes (root layout, auth group, tabs group, 404)
  config/                 env.ts / env.js: EXPO_PUBLIC_* validation and constants
  features/
    auth/                 AuthForm, useAuth, authService (+ types/ in TypeScript)
    home/                 HomeSummary, useHome, homeService
  shared/
    api/                  fetch client, base URL, error normalization
    components/           Screen and Button primitives
    theme/                colors, spacing, radius, typography tokens
    utils/                formatting and validation helpers
__tests__/                unit and component tests (Jest + Testing Library)
assets/                   icon, splash, adaptive icon, and favicon references
```

Feature code stays inside its feature folder. Cross-feature code must go through `src/shared`; a feature must not import another feature's internals. Use relative imports inside a feature and `@/*` aliases (TypeScript) for cross-cutting imports.

## Environment

Only `EXPO_PUBLIC_*` variables are embedded in the app bundle; they are public by design. Keep secrets on the backend.

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `EXPO_PUBLIC_API_URL` | no | `https://api.example.com` | Base URL used by the API client |
| `EXPO_PUBLIC_APP_NAME` | no | project name | Display name used by the home screen |
| `EXPO_PUBLIC_APP_ENV` | no | `development` | Environment flavor/stage: `development`, `staging`, or `production` |

`src/config/env.*` validates values at startup (including stage and URL format). An invalid value fails fast with a readable error.

Use stage-specific env files/CI variables per environment, for example:

```sh
# local development
EXPO_PUBLIC_APP_ENV=development
EXPO_PUBLIC_API_URL=http://localhost:3000

# staging
EXPO_PUBLIC_APP_ENV=staging
EXPO_PUBLIC_API_URL=https://api.staging.example.com

# production
EXPO_PUBLIC_APP_ENV=production
EXPO_PUBLIC_API_URL=https://api.example.com
```

## Verification

```sh
{{pm}} test
{{pm}} run test:coverage
{{pm}} run lint
{{pm}} run format:check
{{pm}} run doctor
{{pm}} run typecheck   # TypeScript variant only
bash scripts/validate-docs.sh
```

Tests cover environment validation, API error normalization, service calls with a mocked `fetch`, and the shared UI primitives. All tests referenced by `package.json` live in `__tests__/`.

## Native assets and publishing

`app.json` references `assets/icon.png`, `assets/splash.png`, `assets/adaptive-icon.png`, and `assets/favicon.png`. Add real images at those paths before building or publishing; the folder currently contains only `.gitkeep` so the template stays text-only. Replace the `com.example.*` bundle identifier and Android package in `app.json` first.

Builds and store releases use [EAS](https://docs.expo.dev/eas/):

```sh
npx eas-cli build
```

Add native modules with `npx expo install <package>` so versions match this Expo SDK.

## Store release & signing checklist

- [ ] Set a unique bundle identifier / Android package in `app.json` (replace `com.example.*`).
- [ ] Configure app name, version, build number/versionCode, icons, splash, and permissions in `app.json` / `app.config.*`.
- [ ] Create environment-specific config for `development`, `staging`, and `production` (`EXPO_PUBLIC_APP_ENV`, `EXPO_PUBLIC_API_URL`, and EAS profiles).
- [ ] Configure EAS credentials: Apple App Store Connect API key/certificates/profiles for iOS, and Android upload keystore / Play App Signing for Android.
- [ ] Store signing credentials in EAS or your approved secret manager; never commit keystores, certificates, `.p12`, or provisioning profiles.
- [ ] Verify API endpoints, feature flags, and analytics/error reporting point to the intended stage.
- [ ] Run `{{pm}} run lint`, `{{pm}} test`, `{{pm}} run doctor`, and smoke test on physical devices/simulators.
- [ ] Build release artifacts with EAS (`npx eas-cli build --profile production --platform all`).
- [ ] Test the signed build (TestFlight/Internal App Sharing) before public release.
- [ ] Submit with `npx eas-cli submit` after store metadata, privacy labels, screenshots, and review notes are ready.
- [ ] Tag the release, update `CHANGELOG.md`, and record the release in `docs/team/runbooks/deployment.md`.
