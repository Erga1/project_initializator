/// Domain-level failure returned by repositories and use cases.
///
/// Failures represent expected error states that the UI can handle.
sealed class Failure {
  const Failure(this.message, {this.cause});

  final String message;
  final Object? cause;

  @override
  String toString() => '$runtimeType($message)';
}

class NetworkFailure extends Failure {
  const NetworkFailure(super.message, {super.cause});
}

class ServerFailure extends Failure {
  const ServerFailure(super.message, {this.statusCode, super.cause});

  final int? statusCode;
}

class UnexpectedFailure extends Failure {
  const UnexpectedFailure(super.message, {super.cause});
}
