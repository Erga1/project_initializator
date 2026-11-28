import { env } from './env.js';

export class ApiClientError extends Error {
  constructor(message, status, path) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.path = path;
  }
}

/**
 * @param {string} baseUrl
 * @param {string} path
 * @returns {string}
 */
function resolveUrl(baseUrl, path) {
  if (/^https?:\/\//i.test(path)) return path;
  return `${baseUrl}/${path.replace(/^\/+/, '')}`;
}

/**
 * Small fetch wrapper with a configurable base URL and normalized errors.
 * Pass `baseUrl: ''` to call same-origin App Router routes from the browser.
 *
 * @param {{ baseUrl?: string, fetch?: typeof fetch }} [options]
 */
export function createApiClient(options = {}) {
  const baseUrl = (options.baseUrl ?? env.apiUrl).replace(/\/+$/, '');
  const fetchImpl = options.fetch ?? fetch;

  /**
   * @param {string} path
   * @param {object} [requestOptions]
   */
  async function request(path, requestOptions = {}) {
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
        const payload = await response.json();
        message = payload?.message || payload?.error || message;
      } catch {
        // The error response did not include a JSON body; keep the status message.
      }
      throw new ApiClientError(message, response.status, path);
    }

    if (response.status === 204) return undefined;
    return response.json();
  }

  return {
    request,
    get: (path, options = {}) => request(path, { ...options, method: 'GET' }),
    post: (path, body, options = {}) => request(path, { ...options, method: 'POST', body }),
  };
}

export const apiClient = createApiClient();
