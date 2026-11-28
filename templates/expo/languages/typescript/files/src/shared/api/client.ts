import { env } from '../../config/env';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
export type RequestBody = Record<string, unknown>;

export type ApiErrorKind =
  | 'network'
  | 'timeout'
  | 'unauthorized'
  | 'forbidden'
  | 'not_found'
  | 'validation'
  | 'conflict'
  | 'rate_limited'
  | 'server'
  | 'client'
  | 'unknown';

export interface RetryContext {
  attempt: number;
  maxRetries: number;
  error: ApiError;
  method: HttpMethod;
  path: string;
}

export interface RetryOptions {
  /** Number of retries after the initial attempt. Defaults to 0. */
  retries?: number;
  /** Return true to retry. Defaults to retrying transient network/timeout/5xx/429 errors. */
  shouldRetry?: (context: RetryContext) => boolean;
  /** Delay in ms before the next attempt. Defaults to exponential backoff with jitter. */
  backoffMs?: (context: RetryContext) => number;
  /** Called before waiting/retrying. Useful for logging or metrics. */
  onRetry?: (context: RetryContext & { delayMs: number }) => void | Promise<void>;
}

export interface RequestOptions {
  method?: HttpMethod;
  body?: RequestBody;
  headers?: Record<string, string>;
  signal?: AbortSignal;
  /** Request timeout in milliseconds. Defaults to 15000. Set 0 to disable. */
  timeoutMs?: number;
  /** Correlation ID sent as X-Request-Id. Generated when omitted. */
  correlationId?: string;
  /** Retry/backoff hooks. Disabled by default. */
  retry?: RetryOptions;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details: unknown;
  readonly kind: ApiErrorKind;
  readonly requestId?: string;
  readonly retryable: boolean;
  readonly cause?: unknown;

  constructor(
    message: string,
    status: number,
    code = 'UNKNOWN',
    details?: unknown,
    options: {
      kind?: ApiErrorKind;
      requestId?: string;
      retryable?: boolean;
      cause?: unknown;
    } = {},
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
    this.kind = options.kind ?? mapStatusToKind(status, code);
    this.requestId = options.requestId;
    this.retryable = options.retryable ?? isRetryableStatus(status, this.kind);
    this.cause = options.cause;
    Object.setPrototypeOf(this, ApiError.prototype);
  }
}

export class NetworkApiError extends ApiError {
  constructor(message: string, options: { requestId?: string; cause?: unknown; code?: string } = {}) {
    super(message, 0, options.code ?? 'NETWORK_ERROR', undefined, {
      kind: 'network',
      requestId: options.requestId,
      retryable: true,
      cause: options.cause,
    });
    this.name = 'NetworkApiError';
  }
}

export class TimeoutApiError extends ApiError {
  constructor(message = 'Request timed out', options: { requestId?: string; cause?: unknown } = {}) {
    super(message, 0, 'TIMEOUT_ERROR', undefined, {
      kind: 'timeout',
      requestId: options.requestId,
      retryable: true,
      cause: options.cause,
    });
    this.name = 'TimeoutApiError';
  }
}

function asRecord(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

export function mapStatusToKind(status: number, code = ''): ApiErrorKind {
  const normalizedCode = code.trim().toUpperCase();
  if (status === 0) {
    return normalizedCode === 'TIMEOUT_ERROR' ? 'timeout' : 'network';
  }
  if (status === 401) return 'unauthorized';
  if (status === 403) return 'forbidden';
  if (status === 404) return 'not_found';
  if (status === 409) return 'conflict';
  if (status === 429) return 'rate_limited';
  if (status === 400 || status === 422) return 'validation';
  if (status >= 500) return 'server';
  if (status >= 400) return 'client';
  return 'unknown';
}

export function isRetryableStatus(status: number, kind: ApiErrorKind): boolean {
  if (kind === 'network' || kind === 'timeout' || kind === 'rate_limited') return true;
  return status >= 500;
}

export function toApiError(
  status: number,
  payload: unknown,
  fallbackMessage = 'Request failed',
  requestId?: string,
): ApiError {
  const record = asRecord(payload);
  const serverMessage = typeof record.message === 'string' ? record.message.trim() : '';
  const plainMessage = typeof payload === 'string' ? payload.trim() : '';
  const message = serverMessage || plainMessage || fallbackMessage;
  const code =
    typeof record.code === 'string' && record.code.trim()
      ? record.code.trim()
      : status === 0
        ? 'NETWORK_ERROR'
        : 'HTTP_ERROR';
  const kind = mapStatusToKind(status, code);
  return new ApiError(message, status, code, record.details ?? payload, { kind, requestId });
}

export function buildUrl(path: string, baseUrl: string = env.apiUrl): string {
  return `${baseUrl}/${path.replace(/^\/+/, '')}`;
}

export function createCorrelationId(): string {
  const cryptoObj = globalThis.crypto as { randomUUID?: () => string } | undefined;
  if (cryptoObj?.randomUUID) return cryptoObj.randomUUID();
  const rand = Math.random().toString(16).slice(2, 10);
  return `${Date.now().toString(16)}-${rand}`;
}

async function parseBody(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return { message: text };
  }
}

function defaultShouldRetry({ error, method }: RetryContext): boolean {
  if (!['GET', 'PUT', 'PATCH', 'DELETE'].includes(method)) return false;
  return error.retryable;
}

function defaultBackoffMs({ attempt }: RetryContext): number {
  const base = Math.min(250 * 2 ** Math.max(0, attempt - 1), 2000);
  const jitter = Math.floor(Math.random() * 100);
  return base + jitter;
}

async function wait(ms: number): Promise<void> {
  if (ms <= 0) return;
  await new Promise<void>((resolve) => setTimeout(resolve, ms));
}

function mergeSignals(signals: AbortSignal[]): AbortSignal {
  if (signals.length === 1) return signals[0];
  const controller = new AbortController();
  const onAbort = (signal: AbortSignal) => {
    if (!controller.signal.aborted) controller.abort(signal.reason);
  };
  for (const signal of signals) {
    if (signal.aborted) {
      onAbort(signal);
      break;
    }
    signal.addEventListener('abort', () => onAbort(signal), { once: true });
  }
  return controller.signal;
}

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const {
    method = 'GET',
    body,
    headers = {},
    signal,
    timeoutMs = 15000,
    correlationId = createCorrelationId(),
    retry,
  } = options;
  const maxRetries = Math.max(0, retry?.retries ?? 0);
  const shouldRetry = retry?.shouldRetry ?? defaultShouldRetry;
  const backoffMs = retry?.backoffMs ?? defaultBackoffMs;

  let attempt = 0;
  while (true) {
    attempt += 1;
    const timeoutController = timeoutMs > 0 ? new AbortController() : undefined;
    const timeoutId =
      timeoutController && timeoutMs > 0
        ? setTimeout(() => timeoutController.abort(new Error('Request timeout')), timeoutMs)
        : undefined;
    const mergedSignal =
      timeoutController && signal
        ? mergeSignals([signal, timeoutController.signal])
        : (timeoutController?.signal ?? signal);

    try {
      const response = await fetch(buildUrl(path), {
        method,
        signal: mergedSignal,
        headers: {
          Accept: 'application/json',
          'X-Request-Id': correlationId,
          ...(body ? { 'Content-Type': 'application/json' } : {}),
          ...headers,
        },
        ...(body ? { body: JSON.stringify(body) } : {}),
      });

      const payload = await parseBody(response);
      if (!response.ok) {
        throw toApiError(response.status, payload, `Request failed (${response.status})`, correlationId);
      }
      return payload as T;
    } catch (error) {
      const mappedError = mapThrownError(error, correlationId, timeoutController?.signal.aborted === true);
      const context: RetryContext = { attempt, maxRetries, error: mappedError, method, path };
      if (attempt <= maxRetries && shouldRetry(context)) {
        const delayMs = Math.max(0, backoffMs(context));
        await retry?.onRetry?.({ ...context, delayMs });
        await wait(delayMs);
        continue;
      }
      throw mappedError;
    } finally {
      if (timeoutId !== undefined) clearTimeout(timeoutId);
    }
  }
}

function mapThrownError(error: unknown, requestId: string, timedOut: boolean): ApiError {
  if (error instanceof ApiError) return error;
  if (timedOut) return new TimeoutApiError('Request timed out', { requestId, cause: error });
  if (error instanceof Error && error.name === 'AbortError') {
    return new NetworkApiError('Request was aborted', {
      requestId,
      cause: error,
      code: 'REQUEST_ABORTED',
    });
  }
  if (error instanceof Error) {
    return new NetworkApiError(error.message || 'Network request failed', { requestId, cause: error });
  }
  return new NetworkApiError('Network request failed', { requestId, cause: error });
}

type CallOptions = Omit<RequestOptions, 'method' | 'body'>;

export const api = {
  get<T>(path: string, options: CallOptions = {}): Promise<T> {
    return request<T>(path, { ...options, method: 'GET' });
  },
  post<T>(path: string, body?: RequestBody, options: CallOptions = {}): Promise<T> {
    return request<T>(path, { ...options, method: 'POST', body });
  },
  put<T>(path: string, body?: RequestBody, options: CallOptions = {}): Promise<T> {
    return request<T>(path, { ...options, method: 'PUT', body });
  },
  patch<T>(path: string, body?: RequestBody, options: CallOptions = {}): Promise<T> {
    return request<T>(path, { ...options, method: 'PATCH', body });
  },
  delete<T>(path: string, options: CallOptions = {}): Promise<T> {
    return request<T>(path, { ...options, method: 'DELETE' });
  },
};
