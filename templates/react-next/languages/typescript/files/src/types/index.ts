/** Shared types used across features and the shared lib layer. */

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  headers?: Record<string, string>;
  signal?: AbortSignal;
}

export interface ApiErrorPayload {
  message?: string;
  error?: string;
}

export interface HealthResponse {
  status: 'ok';
  appName: string;
  timestamp: string;
}
