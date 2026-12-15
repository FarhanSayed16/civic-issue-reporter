/// API base URL for SwachhCity backend.
///
/// **Production (default):** your live Render API.
/// Override at build/run time with `--dart-define`:
///
/// ```bash
/// # Live (default)
/// flutter run
///
/// # Android emulator → local backend on your PC
/// flutter run --dart-define=API_BASE_URL=http://10.0.2.2:8585
///
/// # Physical phone on same Wi‑Fi (replace with your PC LAN IP)
/// flutter run --dart-define=API_BASE_URL=http://192.168.x.x:8585
///
/// # USB + adb reverse tcp:8585 tcp:8585
/// flutter run --dart-define=API_BASE_URL=http://127.0.0.1:8585
/// ```
class ApiConfig {
  /// Set this to your real Render URL after first successful deploy
  /// (Dashboard → service → URL), e.g. https://swachhcity-api.onrender.com
  static const String productionBaseUrl =
      String.fromEnvironment(
        'API_BASE_URL',
        defaultValue: 'https://swachhcity-api.onrender.com',
      );

  /// Normalized base with no trailing slash (Dio paths start with /).
  static String get baseUrl {
    var url = productionBaseUrl.trim();
    if (url.endsWith('/')) {
      url = url.substring(0, url.length - 1);
    }
    return url;
  }

  static bool get isLocal =>
      baseUrl.contains('localhost') ||
      baseUrl.contains('127.0.0.1') ||
      baseUrl.contains('10.0.2.2') ||
      RegExp(r'http://192\.168\.').hasMatch(baseUrl);
}
