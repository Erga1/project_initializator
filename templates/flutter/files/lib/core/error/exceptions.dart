/// Data-layer exceptions thrown by datasources and infrastructure code.
///
/// Repositories should catch these and translate them into domain [Failure]s.
class AppException implements Exception {
  const AppException(
    this.message, {
    this.cause,
    this.requestId,
    this.code,
  });

  final String message;
  final Object? cause;
  final String? requestId;
  final String? code;

  @override
  String toString() {
    final id = requestId == null ? '' : ', requestId: $requestId';
    return '$runtimeType($message$id)';
  }
}

class NetworkException extends AppException {
  const NetworkException(
    super.message, {
    super.cause,
    super.requestId,
    super.code = 'NETWORK_ERROR',
  });
}

class TimeoutException extends AppException {
  const TimeoutException(
    super.message, {
    super.cause,
    super.requestId,
    super.code = 'TIMEOUT_ERROR',
  });
}

class ServerException extends AppException {
  const ServerException(
    super.message, {
    this.statusCode,
    super.cause,
    super.requestId,
    super.code = 'SERVER_ERROR',
  });

  final int? statusCode;
}

class UnauthorizedException extends AppException {
  const UnauthorizedException(
    super.message, {
    super.cause,
    super.requestId,
    super.code = 'UNAUTHORIZED',
  });
}

class NotFoundException extends AppException {
  const NotFoundException(
    super.message, {
    super.cause,
    super.requestId,
    super.code = 'NOT_FOUND',
  });
}

class ValidationException extends AppException {
  const ValidationException(
    super.message, {
    this.details,
    super.cause,
    super.requestId,
    super.code = 'VALIDATION_ERROR',
  });

  final Object? details;
}

class ParsingException extends AppException {
  const ParsingException(
    super.message, {
    super.cause,
    super.requestId,
    super.code = 'PARSING_ERROR',
  });
}
