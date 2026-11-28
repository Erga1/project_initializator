# {{projectName}}

A Flutter app scaffolded with a clean, feature-first structure, strict analysis, tests, and CI.

## Project structure

```text
lib/
  main.dart                    # Bootstrap, error zone, dependency init
  app.dart                     # Root MaterialApp, router, and theme wiring
  core/
    config/app_config.dart     # Environment and flavor configuration
    error/                     # Typed failures and exceptions
    network/api_client.dart    # Dio HTTP client and error mapping
    router/app_router.dart     # Centralized route definitions
    theme/app_theme.dart       # Light and dark themes
    utils/logger.dart          # Structured logging helper
  features/
    home/
      data/                    # Datasources, models, repository implementations
      domain/                  # Entities, repository interfaces, use cases
      presentation/            # Pages, widgets, controllers
  shared/
    widgets/                   # Reusable app-wide widgets
test/
  unit/                        # Unit tests
  widget/                      # Widget tests
```

## Development

```sh
flutter pub get
flutter run
```

### Environment flavors/stages

The app supports `development`, `staging`, and `production` flavors via Dart defines. Configuration lives in `lib/core/config/app_config.dart`.

```sh
# development
flutter run \
  --dart-define=APP_FLAVOR=development \
  --dart-define=API_URL=http://10.0.2.2:3000

# staging
flutter run \
  --dart-define=APP_FLAVOR=staging \
  --dart-define=API_URL=https://api.staging.example.com

# production
flutter build apk \
  --dart-define=APP_FLAVOR=production \
  --dart-define=API_URL=https://api.example.com
```

| Dart define | Required | Default | Purpose |
| --- | --- | --- | --- |
| `APP_FLAVOR` | no | `development` | Environment flavor/stage: `development`, `staging`, `production` |
| `API_URL` | no | `http://10.0.2.2:3000` | Backend base URL used by the Dio API client |

`10.0.2.2` is how the Android emulator reaches your computer; the iOS simulator can use `http://localhost:3000`. On a physical device, use your computer's LAN address.

## Verification

```sh
dart format --output=none --set-exit-if-changed .
flutter analyze
flutter test
```

## Notes

- The package ID is `com.example.{{dartName}}`. Change it before publishing.
- HTTP calls go through `lib/core/network/api_client.dart` (Dio) with correlation IDs, timeouts, retry/backoff hooks, and typed error mapping.
- Structured logs go through `lib/core/utils/logger.dart`; PII/secrets are redacted in production.
- Never embed secrets in the app: anything shipped in a mobile binary can be extracted.

## Store release & signing checklist

- [ ] Set a unique application ID/bundle ID (replace `com.example.{{dartName}}`) in Android and iOS platform config.
- [ ] Configure app name, version/build number, icons, splash, and permissions for each platform.
- [ ] Create environment-specific Dart define values for `development`, `staging`, and `production` (`APP_FLAVOR`, `API_URL`).
- [ ] Configure Android signing: create/upload keystore, set `key.properties`/Gradle signing config, and enable Play App Signing.
- [ ] Configure iOS signing: Apple Developer team, App ID, certificates, provisioning profiles, and Xcode signing settings.
- [ ] Store signing credentials and API keys in CI secret management; never commit keystores, `key.properties`, certificates, or provisioning profiles.
- [ ] Verify API endpoints, feature flags, and telemetry point to the intended stage.
- [ ] Run `dart format --output=none --set-exit-if-changed .`, `flutter analyze`, and `flutter test`.
- [ ] Build release artifacts (`flutter build appbundle --release ...`, `flutter build ipa --release ...`) with production Dart defines.
- [ ] Test signed artifacts on real devices and through TestFlight/Internal testing before public release.
- [ ] Submit store metadata/privacy details, tag the release, update `CHANGELOG.md`, and record the release in `docs/team/runbooks/deployment.md`.
