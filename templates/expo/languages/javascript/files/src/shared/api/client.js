import { env } from '../../config/env';

export class ApiError extends Error {
  constructor(message, status, code = 'UNKNOWN', details, options = {}) {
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
  constructor(message, options = {}) {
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
  constructor(message = 'Request timed out', options = {}) {
    super(message, 0, 'TIMEOUT_ERROR', undefined, {
      kind: 'timeout',
      requestId: options.requestId,
      retryable: true,
      cause: options.cause,
    });
    this.name = 'TimeoutApiError';
  }
}

function asRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value) ? value : {};
}

export function mapStatusToKind(status, code = '') {
  const normalizedCode = String(code).trim().toUpperCase();
  if (status === 0) return normalizedCode === 'TIMEOUT_ERROR' ? 'timeout' : 'network';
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

export function isRetryableStatus(status, kind) {
  if (kind === 'network' || kind === 'timeout' || kind === 'rate_limited') return true;
  return status >= 500;
}

export function toApiError(status, payload, fallbackMessage = 'Request failed', requestId) {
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

export function buildUrl(path, baseUrl = env.apiUrl) {
  return `${baseUrl}/${path.replace(/^\/+/, '')}`;
}

export function createCorrelationId() {
  const cryptoObj = globalThis.crypto;
  if (cryptoObj?.randomUUID) return cryptoObj.randomUUID();
  const rand = Math.random().toString(16).slice(2, 10);
  return `${Date.now().toString(16)}-${rand}`;
}

async function parseBody(response) {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return { message: text };
  }
}

function defaultShouldRetry({ error, method }) {
  if (!['GET', 'PUT', 'PATCH', 'DELETE'].includes(method)) return false;
  return error.retryable;
}

function defaultBackoffMs({ attempt }) {
  const base = Math.min(250 * 2 ** Math.max(0, attempt - 1), 2000);
  const jitter = Math.floor(Math.random() * 100);
  return base + jitter;
}

async function wait(ms) {
  if (ms <= 0) return;
  await new Promise((resolve) => setTimeout(resolve, ms));
}

function mergeSignals(signals) {
  if (signals.length === 1) return signals[0];
  const controller = new AbortController();
  const onAbort = (signal) => {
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

function mapThrownError(error, requestId, timedOut) {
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

export async function request(path, options = {}) {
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
      return payload;
    } catch (error) {
      const mappedError = mapThrownError(error, correlationId, timeoutController?.signal.aborted === true);
      const context = { attempt, maxRetries, error: mappedError, method, path };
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

function call(method) {
  return (path, bodyOrOptions = {}, options = {}) => {
    const body = method === 'GET' || method === 'DELETE' ? undefined : bodyOrOptions;
    const requestOptions = method === 'GET' || method === 'DELETE' ? bodyOrOptions : options;
    return request(path, { ...requestOptions, method, body });
  };
}

export const api = {
  get: call('GET'),
  post: call('POST'),
  put: call('PUT'),
  patch: call('PATCH'),
  delete: call('DELETE'),
};
