import { env } from '../../config/env';

type LogLevel = 'debug' | 'info' | 'warn' | 'error';
type LogFields = Record<string, unknown>;

const SENSITIVE_KEYS =
  /pass(word)?|token|secret|authorization|cookie|session|api[_-]?key|credential|private[_-]?key/i;
const PII_KEYS = /email|phone|ssn|address|birth|dob|first[_-]?name|last[_-]?name|full[_-]?name/i;
const EMAIL_PATTERN = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;

function isSensitiveKey(key: string): boolean {
  return SENSITIVE_KEYS.test(key) || PII_KEYS.test(key);
}

function redactString(value: string): string {
  return value.replace(EMAIL_PATTERN, '[REDACTED_EMAIL]');
}

function redactValue(key: string, value: unknown, production: boolean): unknown {
  if (!production) return value;
  if (value === null || value === undefined) return value;
  if (isSensitiveKey(key)) return '[REDACTED]';
  if (typeof value === 'string') return redactString(value);
  if (Array.isArray(value)) {
    return value.map((item, index) => redactValue(`${key}[${index}]`, item, production));
  }
  if (typeof value === 'object') {
    const result: LogFields = {};
    for (const [childKey, childValue] of Object.entries(value as LogFields)) {
      result[childKey] = redactValue(childKey, childValue, production);
    }
    return result;
  }
  return value;
}

function redactFields(fields: LogFields | undefined, production: boolean): LogFields | undefined {
  if (!fields) return undefined;
  const result: LogFields = {};
  for (const [key, value] of Object.entries(fields)) {
    result[key] = redactValue(key, value, production);
  }
  return result;
}

function emit(level: LogLevel, message: string, fields?: LogFields): void {
  const production = env.isProduction;
  const safeMessage = production ? redactString(message) : message;
  const safeFields = redactFields(fields, production);
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    message: safeMessage,
    appEnv: env.appEnv,
    ...(safeFields ? { fields: safeFields } : {}),
  };

  const serialized = JSON.stringify(entry);
  if (level === 'error') {
    console.error(serialized);
    return;
  }
  if (level === 'warn') {
    console.warn(serialized);
    return;
  }
  if (level === 'debug') {
    if (!production) console.debug(serialized);
    return;
  }
  console.info(serialized);
}

export const logger = {
  debug(message: string, fields?: LogFields): void {
    emit('debug', message, fields);
  },
  info(message: string, fields?: LogFields): void {
    emit('info', message, fields);
  },
  warn(message: string, fields?: LogFields): void {
    emit('warn', message, fields);
  },
  error(message: string, fields?: LogFields): void {
    emit('error', message, fields);
  },
  /** Redact sensitive values for logs/errors. In production, PII/secrets are masked. */
  redact<T>(value: T, key = 'value'): T {
    return redactValue(key, value, env.isProduction) as T;
  },
};

export type Logger = typeof logger;
