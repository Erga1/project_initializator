import { env } from '../../config/env';

export class ApiError extends Error {
  constructor(message, status, code = 'UNKNOWN', details) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
    Object.setPrototypeOf(this, ApiError.prototype);
  }
}

function asRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value) ? value : {};
}

export function toApiError(status, payload, fallbackMessage = 'Request failed') {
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

export function buildUrl(path, baseUrl = env.apiUrl) {
  return `${baseUrl}/${path.replace(/^\/+/, '')}`;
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

export async function request(path, options = {}) {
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
  return payload;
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
