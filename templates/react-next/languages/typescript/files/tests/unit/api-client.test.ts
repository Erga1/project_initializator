import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ApiClientError, createApiClient } from '../../src/lib/api-client';
import { jsonResponse, textResponse } from '../setup';

test('GET returns parsed JSON from the configured base URL', async () => {
  const calls: Array<{ input: string; init?: RequestInit }> = [];
  const fetchStub: typeof fetch = async (input, init) => {
    calls.push({ input: String(input), init });
    return jsonResponse({ id: '1' });
  };
  const client = createApiClient({ baseUrl: 'https://api.example.com/v1/', fetch: fetchStub });

  assert.deepEqual(await client.get<{ id: string }>('/items'), { id: '1' });
  assert.equal(calls[0].input, 'https://api.example.com/v1/items');
  assert.equal(calls[0].init?.method, 'GET');
});

test('POST serializes a JSON body', async () => {
  let requestInit: RequestInit | undefined;
  const fetchStub: typeof fetch = async (_input, init) => {
    requestInit = init;
    return jsonResponse({ ok: true }, 201);
  };
  const client = createApiClient({ baseUrl: '', fetch: fetchStub });

  assert.deepEqual(await client.post<{ ok: boolean }>('/api/items', { name: 'Example' }), {
    ok: true,
  });
  assert.equal(requestInit?.method, 'POST');
  assert.deepEqual(requestInit?.headers, {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  });
  assert.equal(requestInit?.body, '{"name":"Example"}');
});

test('error responses are normalized into ApiClientError', async () => {
  const fetchStub: typeof fetch = async () => jsonResponse({ message: 'Invalid request' }, 400);
  const client = createApiClient({ baseUrl: '', fetch: fetchStub });

  await assert.rejects(
    () => client.get('/api/items'),
    (error: unknown) =>
      error instanceof ApiClientError &&
      error.message === 'Invalid request' &&
      error.status === 400 &&
      error.path === '/api/items',
  );
});

test('non-JSON errors keep the status message', async () => {
  const fetchStub: typeof fetch = async () => textResponse('Bad gateway', 502);
  const client = createApiClient({ baseUrl: '', fetch: fetchStub });

  await assert.rejects(() => client.get('/api/items'), /status 502/);
});
