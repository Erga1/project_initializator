export type AppEnvironment = 'development' | 'test' | 'production';

export interface AppEnv {
  appName: string;
  apiUrl: string;
  environment: AppEnvironment;
}

export type EnvSource = Record<string, string | undefined>;

const DEFAULT_API_URL = 'http://localhost:3001';
const VALID_ENVIRONMENTS: readonly AppEnvironment[] = ['development', 'test', 'production'];

/** Validate configuration at the boundary. Pure so tests can supply their own source. */
export function validateEnv(source: EnvSource = process.env): AppEnv {
  const appName = (source.NEXT_PUBLIC_APP_NAME ?? '').trim() || '{{projectName}}';
  const rawApiUrl = (source.NEXT_PUBLIC_API_URL ?? '').trim() || DEFAULT_API_URL;

  let parsed: URL;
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
  if (!VALID_ENVIRONMENTS.includes(rawEnvironment as AppEnvironment)) {
    throw new Error(`APP_ENV must be one of: ${VALID_ENVIRONMENTS.join(', ')}.`);
  }

  return {
    appName,
    apiUrl: parsed.toString().replace(/\/+$/, ''),
    environment: rawEnvironment as AppEnvironment,
  };
}

export const env: AppEnv = validateEnv();
