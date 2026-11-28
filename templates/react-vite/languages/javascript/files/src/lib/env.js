const DEFAULT_API_URL = 'http://localhost:3000';

function readString(source, key) {
  const value = source[key];
  return typeof value === 'string' ? value : undefined;
}

function normalizeBaseUrl(value, fallback) {
  const candidate = (value || '').trim();
  if (!candidate) return fallback;

  try {
    const url = new URL(candidate, window.location.origin);
    return `${url.origin}${url.pathname.replace(/\/$/, '')}`;
  } catch {
    return fallback;
  }
}

/**
 * Validate public client environment. Vite only exposes VITE_* variables to browser code;
 * server-only secrets must never be placed in VITE_* variables.
 *
 * @param {Record<string, string | boolean | undefined>} [source]
 */
export function validatePublicEnv(source = import.meta.env) {
  return Object.freeze({
    apiUrl: normalizeBaseUrl(readString(source, 'VITE_API_URL'), DEFAULT_API_URL),
    appName: (readString(source, 'VITE_APP_NAME') || '').trim() || '{{projectName}}',
    isDev: source.DEV === true,
    isProd: source.PROD === true,
    mode: (readString(source, 'MODE') || 'development').trim() || 'development',
  });
}

/** Public env validated at module load. Only VITE_* values are client-safe. */
export const publicEnv = validatePublicEnv();

/** Backward-compatible alias. */
export const env = publicEnv;
