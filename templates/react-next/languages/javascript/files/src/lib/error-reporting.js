/**
 * @typedef {object} ErrorReportContext
 * @property {string} [componentStack]
 * @property {string} [boundary]
 *
 * @typedef {object} ErrorReport
 * @property {'error'} level
 * @property {string} message
 * @property {string} name
 * @property {string} [stack]
 * @property {string} correlationId
 * @property {string} timestamp
 * @property {ErrorReportContext} [context]
 */

/** @returns {string} */
export function createCorrelationId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `err-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Structured error reporting hook point. Replace the console sink with your
 * observability provider (Sentry, Datadog, OTEL, etc.) while keeping the same shape.
 *
 * @param {unknown} error
 * @param {ErrorReportContext} [context]
 * @returns {ErrorReport}
 */
export function reportError(error, context) {
  const normalized = error instanceof Error ? error : new Error(String(error));
  const report = {
    level: 'error',
    message: normalized.message || 'Unknown error',
    name: normalized.name || 'Error',
    stack: normalized.stack,
    correlationId: createCorrelationId(),
    timestamp: new Date().toISOString(),
    ...(context ? { context } : {}),
  };

  console.error('[error-report]', report);
  return report;
}

/** React hook returning a stable error reporter for client components. */
export function useErrorReporting() {
  return { reportError, createCorrelationId };
}
