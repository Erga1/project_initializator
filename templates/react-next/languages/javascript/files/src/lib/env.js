/**
 * @typedef {'development' | 'test' | 'production'} AppEnvironment
 *
 * @typedef {object} AppEnv
 * @property {string} appName
 * @property {string} apiUrl
 * @property {AppEnvironment} environment
 */

/** @typedef {Record<string, string | undefined>} EnvSource */

const DEFAULT_API_URL = 'http://localhost:3001';
const VALID_ENVIRONMENTS = ['development', 'test', 'production'];

/**
 * Validate configuration at the boundary. Pure so tests can supply their own source.
 *
 * @param {EnvSource} [source]
 * @returns {AppEnv}
 */
export function validateEnv(source = process.env) {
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

  const rawEnvironment = (source.APP_ENV ?? '').trim() || 'development';
  if (!VALID_ENVIRONMENTS.includes(rawEnvironment)) {
    throw new Error(`APP_ENV must be one of: ${VALID_ENVIRONMENTS.join(', ')}.`);
  }

  return {
    appName,
    apiUrl: parsed.toString().replace(/\/+$/, ''),
    environment: rawEnvironment,
  };
}

export const env = validateEnv();
