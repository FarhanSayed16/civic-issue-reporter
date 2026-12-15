import 'package:dio/dio.dart';
import 'api_config.dart';

/// Shared Dio client — points at live Render by default, or local via dart-define.
final Dio dio = _createDio();

Dio _createDio() {
  final dioInstance = Dio(
    BaseOptions(
      baseUrl: ApiConfig.baseUrl,
      connectTimeout: const Duration(seconds: 20),
      receiveTimeout: const Duration(seconds: 60),
      sendTimeout: const Duration(seconds: 90),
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
