import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ApiClientError, createApiClient } from '../../src/lib/api-client.js';
import { jsonResponse, textResponse } from '../setup.js';

test('GET returns parsed JSON from the configured base URL', async () => {
  const calls = [];
  const client = createApiClient({
    baseUrl: 'https://api.example.com/v1/',
    fetch: async (input, init) => {
      calls.push({ input: String(input), init });
      return jsonResponse({ id: '1' });
    },
  });

  assert.deepEqual(await client.get('/items'), { id: '1' });
  assert.equal(calls[0].input, 'https://api.example.com/v1/items');
  assert.equal(calls[0].init.method, 'GET');
});

test('POST serializes a JSON body', async () => {
  let requestInit;
  const client = createApiClient({
    baseUrl: '',
    fetch: async (input, init) => {
      requestInit = init;
      return jsonResponse({ ok: true }, 201);
    },
  });

  assert.deepEqual(await client.post('/api/items', { name: 'Example' }), { ok: true });
  assert.equal(requestInit.method, 'POST');
  assert.equal(requestInit.headers['Content-Type'], 'application/json');
  assert.equal(requestInit.body, '{"name":"Example"}');
});

test('error responses are normalized into ApiClientError', async () => {
  const client = createApiClient({
    baseUrl: '',
    fetch: async () => jsonResponse({ message: 'Invalid request' }, 400),
  });

  await assert.rejects(
    () => client.get('/api/items'),
    (error) =>
      error instanceof ApiClientError &&
      error.message === 'Invalid request' &&
      error.status === 400 &&
      error.path === '/api/items',
  );
});

test('non-JSON errors keep the status message', async () => {
  const client = createApiClient({
    baseUrl: '',
    fetch: async () => textResponse('Bad gateway', 502),
  });

  await assert.rejects(() => client.get('/api/items'), /status 502/);
});
