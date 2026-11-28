/// Application environment and flavor configuration.
///
/// Override values at build time with `--dart-define`:
/// ```sh
/// flutter run \
///   --dart-define=APP_FLAVOR=staging \
///   --dart-define=API_URL=https://api.staging.example.com
/// ```
///
/// Supported flavors/stages: `development`, `staging`, `production`.
class AppConfig {
  const AppConfig._();

  static const String flavorDevelopment = 'development';
  static const String flavorStaging = 'staging';
  static const String flavorProduction = 'production';
  static const Set<String> supportedFlavors = <String>{
    flavorDevelopment,
    flavorStaging,
    flavorProduction,
  };

  /// Base URL of your backend. The default targets the host machine from the
  /// Android emulator. The iOS simulator can use http://localhost:3000 instead.
  static const String apiUrl = String.fromEnvironment(
    'API_URL',
    defaultValue: 'http://10.0.2.2:3000',
  );

  /// Raw flavor value passed via `--dart-define=APP_FLAVOR=<flavor>`.
  static const String appFlavor = String.fromEnvironment(
    'APP_FLAVOR',
    defaultValue: flavorDevelopment,
  );

  /// Normalized flavor/stage. Unknown values fall back to development so local
  /// runs remain safe; validate release pipelines to pass an explicit flavor.
  static String get stage {
    final normalized = appFlavor.trim().toLowerCase();
    if (supportedFlavors.contains(normalized)) return normalized;
    return flavorDevelopment;
  }

  static bool get isDevelopment => stage == flavorDevelopment;
  static bool get isStaging => stage == flavorStaging;
  static bool get isProduction => stage == flavorProduction;

  /// Timeout applied by the default API client.
  static const Duration apiTimeout = Duration(seconds: 15);

  /// Maximum retry attempts for idempotent requests. Set to 0 to disable.
  static const int apiMaxRetries = 2;
}
