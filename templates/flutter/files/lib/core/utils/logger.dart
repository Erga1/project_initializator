import 'dart:convert';
import 'dart:developer' as developer;

import 'package:flutter/foundation.dart';

import '../config/app_config.dart';

/// Structured logging helper for app and infrastructure events.
///
/// In production, debug logs are suppressed and sensitive PII/secrets are
/// redacted from messages and metadata.
class AppLogger {
  const AppLogger._();

  static final RegExp _sensitiveKeyPattern = RegExp(
    r'pass(word)?|token|secret|authorization|cookie|session|api[_-]?key|credential|private[_-]?key|email|phone|ssn|address|birth|dob|first[_-]?name|last[_-]?name|full[_-]?name',
    caseSensitive: false,
  );
  static final RegExp _emailPattern = RegExp(
    r'[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}',
    caseSensitive: false,
  );

  static void init() {
    info('Logger initialized', <String, Object?>{'flavor': AppConfig.stage});
  }

  static void debug(
    String message, [
    Object? error,
    StackTrace? stackTrace,
    Map<String, Object?> fields = const <String, Object?>{},
  ]) {
    _log('DEBUG', message, error, stackTrace, fields);
  }

  static void info(
    String message, [
    Object? error,
    StackTrace? stackTrace,
    Map<String, Object?> fields = const <String, Object?>{},
  ]) {
    _log('INFO', message, error, stackTrace, fields);
  }

  static void warning(
    String message, [
    Object? error,
    StackTrace? stackTrace,
    Map<String, Object?> fields = const <String, Object?>{},
  ]) {
    _log('WARN', message, error, stackTrace, fields);
  }

  static void error(
    String message, [
    Object? error,
    StackTrace? stackTrace,
    Map<String, Object?> fields = const <String, Object?>{},
  ]) {
    _log('ERROR', message, error, stackTrace, fields);
  }

  static void _log(
    String level,
    String message,
    Object? err,
    StackTrace? stackTrace,
    Map<String, Object?> fields,
  ) {
    final production = AppConfig.isProduction;
    if (production && level == 'DEBUG') return;

    final safeMessage = _redactString(message, production);
    final safeFields = <String, Object?>{};
    for (final entry in fields.entries) {
      safeFields[entry.key] = _redactValue(entry.key, entry.value, production);
    }
    if (err != null) {
      safeFields['error'] = production ? err.runtimeType.toString() : err.toString();
    }
    if (stackTrace != null && !production) {
      safeFields['stackTrace'] = stackTrace.toString();
    }

    final payload = <String, Object?>{
      'timestamp': DateTime.now().toIso8601String(),
      'level': level,
      'message': safeMessage,
      'flavor': AppConfig.stage,
      if (safeFields.isNotEmpty) 'fields': safeFields,
    };
    final serialized = jsonEncode(payload);

    developer.log(
      safeMessage,
      name: 'app',
      level: level == 'ERROR' ? 1000 : 800,
      error: production ? null : err,
      stackTrace: production ? null : stackTrace,
    );

    if (kDebugMode || !production || level == 'ERROR' || level == 'WARN') {
      debugPrint(serialized);
    }
  }

  static Object? _redactValue(String key, Object? value, bool production) {
    if (!production) return value;
    if (value == null) return null;
    if (_sensitiveKeyPattern.hasMatch(key)) return '[REDACTED]';
    if (value is String) return _redactString(value, production);
    if (value is Iterable) {
      return value
          .map((item) => _redactValue(key, item, production))
          .toList(growable: false);
    }
    if (value is Map) {
      final result = <String, Object?>{};
      for (final entry in value.entries) {
        final childKey = entry.key.toString();
        result[childKey] = _redactValue(childKey, entry.value, production);
      }
      return result;
    }
    return value;
  }

  static String _redactString(String value, bool production) {
    if (!production) return value;
    return value.replaceAll(_emailPattern, '[REDACTED_EMAIL]');
  }
}
