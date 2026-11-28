import { env } from './env';

export interface RequestOptions extends Omit<RequestInit, 'body' | 'headers'> {
  body?: unknown;
  headers?: HeadersInit;
}

export class ApiError extends Error {
  readonly status?: number;
  readonly url: string;

  constructor(message: string, { status, url, cause }: { status?: number; url: string; cause?: unknown }) {
    super(message, cause ? { cause } : undefined);
    this.name = 'ApiError';
    this.status = status;
    this.url = url;
  }
}

function buildUrl(path: string): string {
  return new URL(path.replace(/^\/+/, ''), `${env.apiUrl}/`).toString();
}

async function readPayload(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return undefined;

  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new ApiError('Invalid JSON response', {
      status: response.status,
      url: response.url,
    });
  }
}

function errorMessage(payload: unknown, status: number): string {
  if (payload && typeof payload === 'object' && 'message' in payload) {
    const message = (payload as { message?: unknown }).message;
    if (typeof message === 'string') return message;
  }
  return `Request failed with status ${status}`;
}

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { body, headers, signal, ...rest } = options;
  const url = buildUrl(path);
  const requestHeaders = new Headers(headers);
  requestHeaders.set('Accept', 'application/json');

  let serializedBody: string | undefined;
  if (body !== undefined) {
    requestHeaders.set('Content-Type', 'application/json');
    serializedBody = JSON.stringify(body);
  }

  let response: Response;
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
    throw new ApiError(errorMessage(payload, response.status), {
      status: response.status,
      url,
    });
  }

  return payload as T;
}
