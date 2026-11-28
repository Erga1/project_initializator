const DEFAULT_API_URL = 'http://localhost:3000';

export interface Env {
  apiUrl: string;
  appName: string;
  isDev: boolean;
  isProd: boolean;
}

function normalizeBaseUrl(value: string | undefined, fallback: string): string {
  const candidate = (value || '').trim();
  if (!candidate) return fallback;

  try {
    const url = new URL(candidate, window.location.origin);
    return `${url.origin}${url.pathname.replace(/\/$/, '')}`;
  } catch {
    return fallback;
  }
}

export const env: Env = {
  apiUrl: normalizeBaseUrl(import.meta.env.VITE_API_URL, DEFAULT_API_URL),
  appName: (import.meta.env.VITE_APP_NAME || '').trim() || '{{projectName}}',
  isDev: import.meta.env.DEV,
  isProd: import.meta.env.PROD,
};
