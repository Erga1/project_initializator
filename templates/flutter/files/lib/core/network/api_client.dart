import 'package:dio/dio.dart';

import '../config/app_config.dart';
import '../error/exceptions.dart';
import '../utils/logger.dart';

/// Creates a configured Dio HTTP client for the application.
Dio createApiClient({String? baseUrl}) {
  final dio = Dio(
    BaseOptions(
      baseUrl: baseUrl ?? AppConfig.apiUrl,
      connectTimeout: const Duration(seconds: 10),
      receiveTimeout: const Duration(seconds: 15),
      sendTimeout: const Duration(seconds: 15),
      headers: const <String, Object?>{
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
    ),
  );

  dio.interceptors.add(
    InterceptorsWrapper(
      onError: (error, handler) {
        AppLogger.warning('API request failed', error, error.stackTrace);
        handler.next(error);
      },
    ),
  );

  return dio;
}

/// Maps Dio failures to typed application exceptions.
AppException mapDioException(DioException error) {
  switch (error.type) {
    case DioExceptionType.connectionTimeout:
    case DioExceptionType.sendTimeout:
    case DioExceptionType.receiveTimeout:
    case DioExceptionType.connectionError:
      return NetworkException('Network request failed', cause: error);
    case DioExceptionType.badResponse:
      final statusCode = error.response?.statusCode;
      return ServerException(
        'Server returned an error response',
        statusCode: statusCode,
        cause: error,
      );
    case DioExceptionType.badCertificate:
    case DioExceptionType.cancel:
    case DioExceptionType.unknown:
      return NetworkException('Unexpected network error', cause: error);
  }
}
