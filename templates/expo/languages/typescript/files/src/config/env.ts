export type AppEnv = {
  apiUrl: string;
  appName: string;
};

export const DEFAULT_API_URL = 'https://api.example.com';

type EnvSource = Record<string, string | undefined>;

declare const process: { env: EnvSource };

export function validateEnv(
  source: EnvSource = {
    EXPO_PUBLIC_API_URL: process.env.EXPO_PUBLIC_API_URL,
    EXPO_PUBLIC_APP_NAME: process.env.EXPO_PUBLIC_APP_NAME,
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
  return { apiUrl: apiUrl.replace(/\/+$/, ''), appName };
}

export const env: AppEnv = validateEnv();
