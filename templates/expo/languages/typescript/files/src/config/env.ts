export type AppStage = 'development' | 'staging' | 'production';

export type AppEnv = {
  apiUrl: string;
  appName: string;
  /** Deployment flavor/stage. Set EXPO_PUBLIC_APP_ENV to development|staging|production. */
  appEnv: AppStage;
  isDevelopment: boolean;
  isStaging: boolean;
  isProduction: boolean;
};

export const DEFAULT_API_URL = 'https://api.example.com';
export const DEFAULT_APP_ENV: AppStage = 'development';
const APP_STAGES: readonly AppStage[] = ['development', 'staging', 'production'];

type EnvSource = Record<string, string | undefined>;

declare const process: { env: EnvSource };

export function normalizeAppEnv(value: string | undefined): AppStage {
  const normalized = (value ?? '').trim().toLowerCase();
  if (!normalized) return DEFAULT_APP_ENV;
  if ((APP_STAGES as readonly string[]).includes(normalized)) {
    return normalized as AppStage;
  }
  throw new Error(
    `EXPO_PUBLIC_APP_ENV must be one of: ${APP_STAGES.join(', ')}. Received "${value}".`,
  );
}

export function validateEnv(
  source: EnvSource = {
    EXPO_PUBLIC_API_URL: process.env.EXPO_PUBLIC_API_URL,
    EXPO_PUBLIC_APP_NAME: process.env.EXPO_PUBLIC_APP_NAME,
    EXPO_PUBLIC_APP_ENV: process.env.EXPO_PUBLIC_APP_ENV,
  },
): AppEnv {
  const rawUrl = (source.EXPO_PUBLIC_API_URL ?? '').trim();
  const apiUrl = rawUrl || DEFAULT_API_URL;

  let parsed: URL;
  try {
    parsed = new URL(apiUrl);
  } catch {
    throw new Error(
      'EXPO_PUBLIC_API_URL must be an absolute URL, for example https://api.example.com.',
    );
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('EXPO_PUBLIC_API_URL must use http or https.');
  }

  const appName = (source.EXPO_PUBLIC_APP_NAME ?? '').trim() || '{{projectName}}';
  const appEnv = normalizeAppEnv(source.EXPO_PUBLIC_APP_ENV);
  return {
    apiUrl: apiUrl.replace(/\/+$/, ''),
    appName,
    appEnv,
    isDevelopment: appEnv === 'development',
    isStaging: appEnv === 'staging',
    isProduction: appEnv === 'production',
  };
}

export const env: AppEnv = validateEnv();
