/// Data-layer exceptions thrown by datasources and infrastructure code.
///
/// Repositories should catch these and translate them into domain [Failure]s.
class AppException implements Exception {
  const AppException(this.message, {this.cause});

  final String message;
  final Object? cause;

  @override
  String toString() => 'AppException($message)';
}

class NetworkException extends AppException {
  const NetworkException(super.message, {super.cause});
}

class ServerException extends AppException {
  const ServerException(super.message, {this.statusCode, super.cause});

  final int? statusCode;
}

class ParsingException extends AppException {
  const ParsingException(super.message, {super.cause});
}
