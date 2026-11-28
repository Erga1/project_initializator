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

Point the app at your backend with `--dart-define`:

```sh
flutter run --dart-define=API_URL=http://10.0.2.2:3000 --dart-define=APP_FLAVOR=development
```

`10.0.2.2` is how the Android emulator reaches your computer; the iOS simulator can use `http://localhost:3000`. On a physical device, use your computer's LAN address.

## Verification

```sh
dart format --output=none --set-exit-if-changed .
flutter analyze
flutter test
```

## Notes

- The package ID is `com.example.{{dartName}}`. Change it before publishing.
- HTTP calls go through `lib/core/network/api_client.dart` (Dio).
- Never embed secrets in the app: anything shipped in a mobile binary can be extracted.
