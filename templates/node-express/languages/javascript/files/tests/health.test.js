import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { createApp } from '../src/app.js';

let server;
let baseUrl;

before(async () => {
  server = createApp().listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
});

test('GET /health reports service status', async () => {
  const response = await fetch(`${baseUrl}/health`);
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.status, 'ok');
  assert.ok(typeof body.uptimeSeconds === 'number');
  assert.match(response.headers.get('x-request-id') ?? '', /^[0-9a-f-]{36}$/);
});

test('GET /health/live and /health/ready expose probes', async () => {
  const live = await fetch(`${baseUrl}/health/live`);
  assert.equal(live.status, 200);
  assert.equal((await live.json()).status, 'ok');

  const ready = await fetch(`${baseUrl}/health/ready`);
  assert.equal(ready.status, 200);
  const body = await ready.json();
  assert.equal(body.status, 'ok');
  assert.equal(body.checks.process.status, 'up');
});

test('incoming X-Request-Id is propagated to the response and error envelope', async () => {
  const response = await fetch(`${baseUrl}/missing`, {
    headers: { 'X-Request-Id': 'trace-123' },
  });
  assert.equal(response.status, 404);
  assert.equal(response.headers.get('x-request-id'), 'trace-123');
  const body = await response.json();
  assert.equal(body.code, 'NOT_FOUND');
  assert.equal(body.requestId, 'trace-123');
  assert.equal(body.status, 404);
  assert.ok(body.timestamp);
  assert.ok(body.type.startsWith('urn:api:error:'));
});
