import { DEFAULT_API_URL, validateEnv } from '../src/config/env';
import { buildUrl, toApiError } from '../src/shared/api/client';

describe('environment validation', () => {
  it('uses a safe default when no API URL is configured', () => {
    expect(validateEnv({}).apiUrl).toBe(DEFAULT_API_URL);
  });

  it('rejects invalid URLs and normalizes trailing slashes', () => {
    expect(() => validateEnv({ EXPO_PUBLIC_API_URL: 'ftp://files.example.com' })).toThrow(
      /http or https/,
    );
    expect(validateEnv({ EXPO_PUBLIC_API_URL: 'https://api.example.com/' }).apiUrl).toBe(
      'https://api.example.com',
    );
  });

  it('uses the configured app name', () => {
    expect(validateEnv({ EXPO_PUBLIC_APP_NAME: '  Demo  ' }).appName).toBe('Demo');
  });
});

describe('API error normalization', () => {
  it('preserves server messages and codes', () => {
    const error = toApiError(422, { message: 'Invalid payload', code: 'VALIDATION' });
    expect(error).toBeInstanceOf(Error);
    expect(error.status).toBe(422);
    expect(error.code).toBe('VALIDATION');
    expect(error.message).toBe('Invalid payload');
  });

  it('falls back for unexpected payloads', () => {
    expect(toApiError(500, null, 'Server error').message).toBe('Server error');
    expect(toApiError(0, null).code).toBe('NETWORK_ERROR');
  });

  it('builds URLs from the configured base', () => {
    expect(buildUrl('/auth/login', 'https://api.example.com')).toBe(
      'https://api.example.com/auth/login',
    );
  });
});
