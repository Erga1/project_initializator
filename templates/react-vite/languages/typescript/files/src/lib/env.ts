type EnvSource = Record<string, string | boolean | undefined>;

export interface PublicEnv {
  apiUrl: string;
  appName: string;
  isDev: boolean;
  isProd: boolean;
  mode: string;
}

export interface Env extends PublicEnv {}

const DEFAULT_API_URL = 'http://localhost:3000';

function readString(source: EnvSource, key: string): string | undefined {
  const value = source[key];
  return typeof value === 'string' ? value : undefined;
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

/**
 * Validate public client environment. Vite only exposes VITE_* variables to browser code;
 * server-only secrets must never be placed in VITE_* variables.
 */
export function validatePublicEnv(source: EnvSource = import.meta.env as unknown as EnvSource): PublicEnv {
  return {
    apiUrl: normalizeBaseUrl(readString(source, 'VITE_API_URL'), DEFAULT_API_URL),
    appName: (readString(source, 'VITE_APP_NAME') || '').trim() || '{{projectName}}',
    isDev: source.DEV === true,
    isProd: source.PROD === true,
    mode: (readString(source, 'MODE') || 'development').trim() || 'development',
  };
}

/** Public env validated at module load. Only VITE_* values are client-safe. */
export const publicEnv: PublicEnv = validatePublicEnv();

/** Backward-compatible alias. */
export const env: Env = publicEnv;
