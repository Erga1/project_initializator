export type AppEnvironment = 'development' | 'test' | 'production';

export interface PublicEnv {
  appName: string;
  apiUrl: string;
}

export interface ServerEnv extends PublicEnv {
  environment: AppEnvironment;
}

export type EnvSource = Record<string, string | undefined>;

const DEFAULT_API_URL = 'http://localhost:3001';
const VALID_ENVIRONMENTS: readonly AppEnvironment[] = ['development', 'test', 'production'];

function parsePublicEnv(source: EnvSource): PublicEnv {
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

  return {
    appName,
    apiUrl: parsed.toString().replace(/\/+$/, ''),
  };
}

/** Validate public, client-safe configuration. Safe to import from client components. */
export function validatePublicEnv(source: EnvSource = process.env): PublicEnv {
  return parsePublicEnv(source);
}

/**
 * Validate server-only configuration. Call only from server code (route handlers,
 * server components, server actions, instrumentation). Never import this into client components.
 */
export function validateServerEnv(source: EnvSource = process.env): ServerEnv {
  const publicEnv = parsePublicEnv(source);
  const rawEnvironment = (source.APP_ENV ?? source.NODE_ENV ?? '').trim() || 'development';
  if (!VALID_ENVIRONMENTS.includes(rawEnvironment as AppEnvironment)) {
    throw new Error(`APP_ENV must be one of: ${VALID_ENVIRONMENTS.join(', ')}.`);
  }

  return {
    ...publicEnv,
    environment: rawEnvironment as AppEnvironment,
  };
}

/** Public env validated at module load. Safe for client and server. */
export const publicEnv: PublicEnv = validatePublicEnv();

/** Backward-compatible alias for public env. */
export const env: PublicEnv = publicEnv;
