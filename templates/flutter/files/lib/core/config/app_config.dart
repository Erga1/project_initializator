/// Application environment and flavor configuration.
///
/// Override values at build time:
/// `flutter run --dart-define=API_URL=https://api.example.com --dart-define=APP_FLAVOR=staging`
class AppConfig {
  const AppConfig._();

  /// Base URL of your backend. The default targets the host machine from the
  /// Android emulator. The iOS simulator can use http://localhost:3000 instead.
  static const String apiUrl = String.fromEnvironment(
    'API_URL',
    defaultValue: 'http://10.0.2.2:3000',
  );

  static const String appFlavor = String.fromEnvironment(
    'APP_FLAVOR',
    defaultValue: 'development',
  );

  static const bool isProduction = appFlavor == 'production';
}
