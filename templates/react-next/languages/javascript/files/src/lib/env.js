/**
 * @typedef {'development' | 'test' | 'production'} AppEnvironment
 *
 * @typedef {object} PublicEnv
 * @property {string} appName
 * @property {string} apiUrl
 *
 * @typedef {PublicEnv & { environment: AppEnvironment }} ServerEnv
 */

/** @typedef {Record<string, string | undefined>} EnvSource */

const DEFAULT_API_URL = 'http://localhost:3001';
const VALID_ENVIRONMENTS = ['development', 'test', 'production'];

/**
 * @param {EnvSource} source
 * @returns {PublicEnv}
 */
function parsePublicEnv(source) {
  const appName = (source.NEXT_PUBLIC_APP_NAME ?? '').trim() || '{{projectName}}';
  const rawApiUrl = (source.NEXT_PUBLIC_API_URL ?? '').trim() || DEFAULT_API_URL;

  let parsed;
  try {
    parsed = new URL(rawApiUrl);
  } catch {
    throw new Error(
      'NEXT_PUBLIC_API_URL must be an absolute URL, for example https://api.example.com.',
    );
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('NEXT_PUBLIC_API_URL must use http or https.');
  }

  return {
    appName,
    apiUrl: parsed.toString().replace(/\/+$/, ''),
  };
}

/**
 * Validate public, client-safe configuration. Safe to import from client components.
 *
 * @param {EnvSource} [source]
 * @returns {PublicEnv}
 */
export function validatePublicEnv(source = process.env) {
  return parsePublicEnv(source);
}

/**
 * Validate server-only configuration. Call only from server code (route handlers,
 * server components, server actions, instrumentation). Never import this into client components.
 *
 * @param {EnvSource} [source]
 * @returns {ServerEnv}
 */
export function validateServerEnv(source = process.env) {
  const publicEnv = parsePublicEnv(source);
  const rawEnvironment = (source.APP_ENV ?? source.NODE_ENV ?? '').trim() || 'development';
  if (!VALID_ENVIRONMENTS.includes(rawEnvironment)) {
    throw new Error(`APP_ENV must be one of: ${VALID_ENVIRONMENTS.join(', ')}.`);
  }

  return {
    ...publicEnv,
    environment: rawEnvironment,
  };
}

/** Public env validated at module load. Safe for client and server. */
export const publicEnv = validatePublicEnv();

/** Backward-compatible alias for public env. */
export const env = publicEnv;
