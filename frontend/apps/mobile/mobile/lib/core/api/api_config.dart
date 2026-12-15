/// API base URL for SwachhCity backend.
///
/// **Production (default):** your live Render API.
/// Override at build/run time with `--dart-define`:
///
/// ```bash
/// flutter run
/// flutter run --dart-define=API_BASE_URL=http://10.0.2.2:8585
/// flutter run --dart-define=API_BASE_URL=http://192.168.x.x:8585
/// ```
class ApiConfig {
  static const String productionBaseUrl =
      String.fromEnvironment(
        'API_BASE_URL',
        defaultValue: 'https://swachhcity-api.onrender.com',
      );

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
