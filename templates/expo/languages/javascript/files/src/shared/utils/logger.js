import { env } from '../../config/env';

const SENSITIVE_KEYS =
  /pass(word)?|token|secret|authorization|cookie|session|api[_-]?key|credential|private[_-]?key/i;
const PII_KEYS = /email|phone|ssn|address|birth|dob|first[_-]?name|last[_-]?name|full[_-]?name/i;
const EMAIL_PATTERN = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;

function isSensitiveKey(key) {
  return SENSITIVE_KEYS.test(key) || PII_KEYS.test(key);
}

function redactString(value) {
  return value.replace(EMAIL_PATTERN, '[REDACTED_EMAIL]');
}

function redactValue(key, value, production) {
  if (!production) return value;
  if (value === null || value === undefined) return value;
  if (isSensitiveKey(key)) return '[REDACTED]';
  if (typeof value === 'string') return redactString(value);
  if (Array.isArray(value)) {
    return value.map((item, index) => redactValue(`${key}[${index}]`, item, production));
  }
  if (typeof value === 'object') {
    const result = {};
    for (const [childKey, childValue] of Object.entries(value)) {
      result[childKey] = redactValue(childKey, childValue, production);
    }
    return result;
  }
  return value;
}

function redactFields(fields, production) {
  if (!fields) return undefined;
  const result = {};
  for (const [key, value] of Object.entries(fields)) {
    result[key] = redactValue(key, value, production);
  }
  return result;
}

function emit(level, message, fields) {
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
  debug(message, fields) {
    emit('debug', message, fields);
  },
  info(message, fields) {
    emit('info', message, fields);
  },
  warn(message, fields) {
    emit('warn', message, fields);
  },
  error(message, fields) {
    emit('error', message, fields);
  },
  /** Redact sensitive values for logs/errors. In production, PII/secrets are masked. */
  redact(value, key = 'value') {
    return redactValue(key, value, env.isProduction);
  },
};
