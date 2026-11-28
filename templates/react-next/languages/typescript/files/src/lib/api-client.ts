import type { ApiErrorPayload, RequestOptions } from '../types';
import { env } from './env';

export class ApiClientError extends Error {
  readonly status: number;
  readonly path: string;

  constructor(message: string, status: number, path: string) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.path = path;
  }
}

export interface ApiClientOptions {
  baseUrl?: string;
  fetch?: typeof fetch;
}

export interface ApiClient {
  request<T>(path: string, options?: RequestOptions): Promise<T>;
  get<T>(path: string, options?: Omit<RequestOptions, 'method' | 'body'>): Promise<T>;
  post<T>(
    path: string,
    body: unknown,
    options?: Omit<RequestOptions, 'method' | 'body'>,
  ): Promise<T>;
}

function resolveUrl(baseUrl: string, path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  return `${baseUrl}/${path.replace(/^\/+/, '')}`;
}

/**
 * Small fetch wrapper with a configurable base URL and normalized errors.
 * Pass `baseUrl: ''` to call same-origin App Router routes from the browser.
 */
export function createApiClient(options: ApiClientOptions = {}): ApiClient {
  const baseUrl = (options.baseUrl ?? env.apiUrl).replace(/\/+$/, '');
  const fetchImpl = options.fetch ?? fetch;

  async function request<T>(path: string, requestOptions: RequestOptions = {}): Promise<T> {
    const { method = 'GET', body, headers = {}, signal } = requestOptions;

    const response = await fetchImpl(resolveUrl(baseUrl, path), {
      method,
      signal,
      headers: {
        Accept: 'application/json',
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
        ...headers,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });

    if (!response.ok) {
      let message = `Request failed with status ${response.status}`;
      try {
        const payload = (await response.json()) as ApiErrorPayload;
        message = payload?.message || payload?.error || message;
      } catch {
        // The error response did not include a JSON body; keep the status message.
      }
      throw new ApiClientError(message, response.status, path);
    }

    if (response.status === 204) return undefined as T;
    return (await response.json()) as T;
  }

  return {
    request,
    get: <T>(path: string, getOptions: Omit<RequestOptions, 'method' | 'body'> = {}) =>
      request<T>(path, { ...getOptions, method: 'GET' }),
    post: <T>(
      path: string,
      body: unknown,
      postOptions: Omit<RequestOptions, 'method' | 'body'> = {},
    ) => request<T>(path, { ...postOptions, method: 'POST', body }),
  };
}

export const apiClient = createApiClient();
