import assert from 'node:assert/strict';
import { test } from 'node:test';
import { validatePublicEnv, validateServerEnv } from '../../src/lib/env.js';

test('validatePublicEnv applies safe defaults', () => {
  assert.deepEqual(validatePublicEnv({}), {
    appName: '{{projectName}}',
    apiUrl: 'http://localhost:3001',
  });
});

test('validatePublicEnv normalizes configured values', () => {
  const result = validatePublicEnv({
    NEXT_PUBLIC_APP_NAME: ' My App ',
    NEXT_PUBLIC_API_URL: 'https://api.example.com/v1/',
  });

  assert.equal(result.appName, 'My App');
  assert.equal(result.apiUrl, 'https://api.example.com/v1');
});

test('validatePublicEnv rejects malformed configuration', () => {
  assert.throws(() => validatePublicEnv({ NEXT_PUBLIC_API_URL: 'not-a-url' }), /absolute URL/);
  assert.throws(
    () => validatePublicEnv({ NEXT_PUBLIC_API_URL: 'ftp://example.com' }),
    /http or https/,
  );
});

test('validateServerEnv validates server-only environment', () => {
  const result = validateServerEnv({
    NEXT_PUBLIC_APP_NAME: 'App',
    NEXT_PUBLIC_API_URL: 'https://api.example.com',
    APP_ENV: 'production',
  });
  assert.equal(result.environment, 'production');
  assert.equal(result.appName, 'App');
});

test('validateServerEnv rejects invalid APP_ENV', () => {
  assert.throws(() => validateServerEnv({ APP_ENV: 'staging' }), /APP_ENV must be one of/);
});
