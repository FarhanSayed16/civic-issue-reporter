import 'package:dio/dio.dart';
import 'api_config.dart';

/// Shared Dio client — points at live Render by default, or local via dart-define.
///
/// Render free-tier services can take 60–90s to wake from sleep; keep timeouts
/// above that so the first login after idle does not fail as a receive timeout.
final Dio dio = _createDio();

Dio _createDio() {
  final isRemote = !ApiConfig.isLocal;
  final dioInstance = Dio(
    BaseOptions(
      baseUrl: ApiConfig.baseUrl,
      connectTimeout: Duration(seconds: isRemote ? 60 : 20),
      receiveTimeout: Duration(seconds: isRemote ? 120 : 60),
      sendTimeout: Duration(seconds: isRemote ? 120 : 90),
      headers: {
        'Accept': 'application/json',
      },
    ),
  );

  dioInstance.interceptors.add(
    LogInterceptor(
      requestBody: true,
      responseBody: true,
      requestHeader: true,
      responseHeader: false,
      error: true,
    ),
  );

  return dioInstance;
}

/// Best-effort wake for sleeping Render instances before auth / first API use.
Future<void> warmApi({Duration timeout = const Duration(seconds: 90)}) async {
  if (ApiConfig.isLocal) return;
  try {
    await dio.get(
      '/health',
      options: Options(
        receiveTimeout: timeout,
        sendTimeout: timeout,
        extra: const {'skipAuth': true},
      ),
    );
  } catch (_) {
    // Ignore — caller still attempts the real request.
  }
}
