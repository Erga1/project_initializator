/// Domain-level failure returned by repositories and use cases.
///
/// Failures represent expected error states that the UI can handle.
sealed class Failure {
  const Failure(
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
  String toString() => '$runtimeType($message)';
}

class NetworkFailure extends Failure {
  const NetworkFailure(super.message, {super.cause, super.requestId, super.code});
}

class TimeoutFailure extends Failure {
  const TimeoutFailure(super.message, {super.cause, super.requestId, super.code});
}

class UnauthorizedFailure extends Failure {
  const UnauthorizedFailure(super.message, {super.cause, super.requestId, super.code});
}

class NotFoundFailure extends Failure {
  const NotFoundFailure(super.message, {super.cause, super.requestId, super.code});
}

class ValidationFailure extends Failure {
  const ValidationFailure(
    super.message, {
    this.details,
    super.cause,
    super.requestId,
    super.code,
  });

  final Object? details;
}

class ServerFailure extends Failure {
  const ServerFailure(
    super.message, {
    this.statusCode,
    super.cause,
    super.requestId,
    super.code,
  });

  final int? statusCode;
}

class UnexpectedFailure extends Failure {
  const UnexpectedFailure(super.message, {super.cause, super.requestId, super.code});
}
