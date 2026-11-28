import 'dart:developer' as developer;

import 'package:flutter/foundation.dart';

/// Small structured logging helper for app and infrastructure events.
class AppLogger {
  const AppLogger._();

  static void init() {
    info('Logger initialized');
  }

  static void info(String message, [Object? error, StackTrace? stackTrace]) {
    _log('INFO', message, error, stackTrace);
  }

  static void warning(String message, [Object? error, StackTrace? stackTrace]) {
    _log('WARN', message, error, stackTrace);
  }

  static void error(String message, [Object? error, StackTrace? stackTrace]) {
    _log('ERROR', message, error, stackTrace);
  }

  static void _log(
    String level,
    String message,
    Object? error,
    StackTrace? stackTrace,
  ) {
    developer.log(
      message,
      name: 'app',
      level: level == 'ERROR' ? 1000 : 800,
      error: error,
      stackTrace: stackTrace,
    );
    if (kDebugMode) {
      final buffer = StringBuffer('[$level] $message');
      if (error != null) {
        buffer.write(' | error: $error');
      }
      debugPrint(buffer.toString());
    }
  }
}
