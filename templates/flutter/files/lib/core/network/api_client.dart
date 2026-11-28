import 'dart:math';

import 'package:dio/dio.dart';

import '../config/app_config.dart';
import '../error/exceptions.dart';
import '../utils/logger.dart';

typedef RetryEvaluator = bool Function(DioException error, int attempt);
typedef RetryBackoff = Duration Function(int attempt);
typedef RetryCallback = void Function(DioException error, int attempt, Duration delay);

/// Creates a configured Dio HTTP client for the application.
///
/// Includes request correlation IDs, timeout handling, retry/backoff hooks,
/// and typed domain error mapping via [mapDioException].
Dio createApiClient({
  String? baseUrl,
  Duration? timeout,
  int maxRetries = AppConfig.apiMaxRetries,
  RetryEvaluator? shouldRetry,
  RetryBackoff? backoff,
  RetryCallback? onRetry,
}) {
  final requestTimeout = timeout ?? AppConfig.apiTimeout;
  final dio = Dio(
    BaseOptions(
      baseUrl: baseUrl ?? AppConfig.apiUrl,
      connectTimeout: requestTimeout,
      receiveTimeout: requestTimeout,
      sendTimeout: requestTimeout,
      headers: const <String, Object?>{
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
    ),
  );

  dio.interceptors.add(
    InterceptorsWrapper(
      onRequest: (options, handler) {
        options.extra.putIfAbsent('requestId', createCorrelationId);
        final requestId = options.extra['requestId']?.toString();
        if (requestId != null && requestId.isNotEmpty) {
          options.headers.putIfAbsent('X-Request-Id', () => requestId);
        }
        handler.next(options);
      },
      onError: (error, handler) {
        final requestId = error.requestOptions.extra['requestId']?.toString();
        AppLogger.warning(
          'API request failed',
          error,
          error.stackTrace,
          <String, Object?>{
            'path': error.requestOptions.path,
            'method': error.requestOptions.method,
            if (requestId != null) 'requestId': requestId,
            if (error.response?.statusCode != null)
              'statusCode': error.response!.statusCode!,
          },
        );
        handler.next(error);
      },
    ),
  );

  dio.interceptors.add(
    _RetryInterceptor(
      dio: dio,
      maxRetries: maxRetries,
      shouldRetry: shouldRetry ?? defaultShouldRetry,
      backoff: backoff ?? defaultBackoff,
      onRetry: onRetry,
    ),
  );

  return dio;
}

String createCorrelationId() {
  final random = Random();
  final suffix = random.nextInt(0xFFFFFF).toRadixString(16).padLeft(6, '0');
  return '${DateTime.now().microsecondsSinceEpoch.toRadixString(16)}-$suffix';
}

bool defaultShouldRetry(DioException error, int attempt) {
  final method = error.requestOptions.method.toUpperCase();
  const idempotent = <String>{'GET', 'HEAD', 'PUT', 'DELETE', 'OPTIONS'};
  if (!idempotent.contains(method)) return false;
  if (error.type == DioExceptionType.connectionTimeout ||
      error.type == DioExceptionType.sendTimeout ||
      error.type == DioExceptionType.receiveTimeout ||
      error.type == DioExceptionType.connectionError) {
    return true;
  }
  final statusCode = error.response?.statusCode;
  return statusCode != null && (statusCode >= 500 || statusCode == 429);
}

Duration defaultBackoff(int attempt) {
  final baseMs = min(250 * pow(2, max(0, attempt - 1)).toInt(), 2000);
  final jitterMs = Random().nextInt(100);
  return Duration(milliseconds: baseMs + jitterMs);
}

class _RetryInterceptor extends Interceptor {
  _RetryInterceptor({
    required this.dio,
    required this.maxRetries,
    required this.shouldRetry,
    required this.backoff,
    this.onRetry,
  });

  final Dio dio;
  final int maxRetries;
  final RetryEvaluator shouldRetry;
  final RetryBackoff backoff;
  final RetryCallback? onRetry;

  @override
  Future<void> onError(
    DioException err,
    ErrorInterceptorHandler handler,
  ) async {
    final attempt = (err.requestOptions.extra['retryAttempt'] as int? ?? 0) + 1;
    if (attempt > maxRetries || !shouldRetry(err, attempt)) {
      handler.next(err);
      return;
    }

    final delay = backoff(attempt);
    onRetry?.call(err, attempt, delay);
    AppLogger.info(
      'Retrying API request',
      null,
      null,
      <String, Object?>{
        'attempt': attempt,
        'maxRetries': maxRetries,
        'delayMs': delay.inMilliseconds,
        'path': err.requestOptions.path,
        'requestId': err.requestOptions.extra['requestId']?.toString() ?? '',
      },
    );

    await Future<void>.delayed(delay);
    final options = err.requestOptions;
    options.extra['retryAttempt'] = attempt;
    try {
      final response = await dio.fetch<dynamic>(options);
      handler.resolve(response);
    } on DioException catch (nextError) {
      handler.next(nextError);
    }
  }
}

/// Maps Dio failures to typed application exceptions.
AppException mapDioException(DioException error) {
  final requestId = error.requestOptions.extra['requestId']?.toString();
  final statusCode = error.response?.statusCode;
  final data = error.response?.data;
  final serverMessage = _extractMessage(data);
  final serverCode = _extractCode(data);

  switch (error.type) {
    case DioExceptionType.connectionTimeout:
    case DioExceptionType.sendTimeout:
    case DioExceptionType.receiveTimeout:
      return TimeoutException(
        serverMessage ?? 'Request timed out',
        cause: error,
        requestId: requestId,
      );
    case DioExceptionType.connectionError:
      return NetworkException(
        serverMessage ?? 'Network request failed',
        cause: error,
        requestId: requestId,
      );
    case DioExceptionType.badResponse:
      return _mapStatusException(
        statusCode,
        serverMessage,
        serverCode,
        data,
        error,
        requestId,
      );
    case DioExceptionType.badCertificate:
    case DioExceptionType.cancel:
    case DioExceptionType.unknown:
      return NetworkException(
        serverMessage ?? 'Unexpected network error',
        cause: error,
        requestId: requestId,
        code: serverCode ?? 'NETWORK_ERROR',
      );
  }
}

AppException _mapStatusException(
  int? statusCode,
  String? message,
  String? code,
  Object? data,
  DioException error,
  String? requestId,
) {
  if (statusCode == 401 || statusCode == 403) {
    return UnauthorizedException(
      message ?? 'Authentication required',
      cause: error,
      requestId: requestId,
      code: code ?? 'UNAUTHORIZED',
    );
  }
  if (statusCode == 404) {
    return NotFoundException(
      message ?? 'Resource not found',
      cause: error,
      requestId: requestId,
      code: code ?? 'NOT_FOUND',
    );
  }
  if (statusCode == 400 || statusCode == 422) {
    return ValidationException(
      message ?? 'Request validation failed',
      details: data,
      cause: error,
      requestId: requestId,
      code: code ?? 'VALIDATION_ERROR',
    );
  }
  return ServerException(
    message ?? 'Server returned an error response',
    statusCode: statusCode,
    cause: error,
    requestId: requestId,
    code: code ?? 'SERVER_ERROR',
  );
}

String? _extractMessage(Object? data) {
  if (data is Map) {
    final message = data['message'];
    if (message is String && message.trim().isNotEmpty) return message.trim();
  }
  if (data is String && data.trim().isNotEmpty) return data.trim();
  return null;
}

String? _extractCode(Object? data) {
  if (data is Map) {
    final code = data['code'];
    if (code is String && code.trim().isNotEmpty) return code.trim();
  }
  return null;
}
