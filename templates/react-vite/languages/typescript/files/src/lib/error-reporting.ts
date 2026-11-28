export interface ErrorReportContext {
  componentStack?: string;
  boundary?: string;
  [key: string]: unknown;
}

export interface ErrorReport {
  level: 'error';
  message: string;
  name: string;
  stack?: string;
  correlationId: string;
  timestamp: string;
  context?: ErrorReportContext;
}

export function createCorrelationId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `err-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Structured error reporting hook point. Replace the console sink with your
 * observability provider (Sentry, Datadog, OTEL, etc.) while keeping the same shape.
 */
export function reportError(error: unknown, context?: ErrorReportContext): ErrorReport {
  const normalized = error instanceof Error ? error : new Error(String(error));
  const report: ErrorReport = {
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
