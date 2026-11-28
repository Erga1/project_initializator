import { env } from './env';

export class ApiError extends Error {
  constructor(message, { status, url, cause } = {}) {
    super(message, cause ? { cause } : undefined);
    this.name = 'ApiError';
    this.status = status;
    this.url = url;
  }
}

function buildUrl(path) {
  return new URL(String(path).replace(/^\/+/, ''), `${env.apiUrl}/`).toString();
}

async function readPayload(response) {
  const text = await response.text();
  if (!text) return undefined;

  try {
    return JSON.parse(text);
  } catch {
    throw new ApiError('Invalid JSON response', {
      status: response.status,
      url: response.url,
    });
  }
}

export async function request(path, options = {}) {
  const { body, headers, signal, ...rest } = options;
  const url = buildUrl(path);
  const requestHeaders = new Headers(headers);
  requestHeaders.set('Accept', 'application/json');

  let serializedBody;
  if (body !== undefined) {
    requestHeaders.set('Content-Type', 'application/json');
    serializedBody = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(url, {
      ...rest,
      signal,
      headers: requestHeaders,
      body: serializedBody,
    });
  } catch (cause) {
    throw new ApiError('Network request failed', { url, cause });
  }

  const payload = await readPayload(response);
  if (!response.ok) {
    const message =
      payload && typeof payload.message === 'string'
        ? payload.message
        : `Request failed with status ${response.status}`;
    throw new ApiError(message, { status: response.status, url });
  }

  return payload;
}
