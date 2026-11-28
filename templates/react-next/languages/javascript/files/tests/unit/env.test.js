import assert from 'node:assert/strict';
import { test } from 'node:test';
import { validateEnv } from '../../src/lib/env.js';

test('validateEnv applies safe defaults', () => {
  assert.deepEqual(validateEnv({}), {
    appName: '{{projectName}}',
    apiUrl: 'http://localhost:3001',
    environment: 'development',
  });
});

test('validateEnv normalizes configured values', () => {
  const result = validateEnv({
    NEXT_PUBLIC_APP_NAME: ' My App ',
    NEXT_PUBLIC_API_URL: 'https://api.example.com/v1/',
    APP_ENV: 'production',
  });

  assert.equal(result.appName, 'My App');
  assert.equal(result.apiUrl, 'https://api.example.com/v1');
  assert.equal(result.environment, 'production');
});

test('validateEnv rejects malformed configuration', () => {
  assert.throws(() => validateEnv({ NEXT_PUBLIC_API_URL: 'not-a-url' }), /absolute URL/);
  assert.throws(() => validateEnv({ NEXT_PUBLIC_API_URL: 'ftp://example.com' }), /http or https/);
  assert.throws(() => validateEnv({ APP_ENV: 'staging' }), /APP_ENV must be one of/);
});
