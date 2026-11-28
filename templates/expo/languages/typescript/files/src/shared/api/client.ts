import { env } from '../../config/env';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
export type RequestBody = Record<string, unknown>;

export interface RequestOptions {
  method?: HttpMethod;
  body?: RequestBody;
  headers?: Record<string, string>;
  signal?: AbortSignal;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details: unknown;

  constructor(message: string, status: number, code = 'UNKNOWN', details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
    Object.setPrototypeOf(this, ApiError.prototype);
  }
}

function asRecord(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

export function toApiError(
  status: number,
  payload: unknown,
  fallbackMessage = 'Request failed',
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
  return new ApiError(message, status, code, record.details ?? payload);
}

export function buildUrl(path: string, baseUrl: string = env.apiUrl): string {
  return `${baseUrl}/${path.replace(/^\/+/, '')}`;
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

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, headers = {}, signal } = options;
  const response = await fetch(buildUrl(path), {
    method,
    signal,
    headers: {
      Accept: 'application/json',
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });

  const payload = await parseBody(response);
  if (!response.ok) {
    throw toApiError(response.status, payload, `Request failed (${response.status})`);
  }
  return payload as T;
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
