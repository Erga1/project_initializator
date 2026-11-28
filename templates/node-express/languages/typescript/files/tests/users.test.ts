import assert from 'node:assert/strict';
import type { Server } from 'node:http';
import { after, before, test } from 'node:test';
import { createApp } from '../src/app.js';

let server: Server;
let baseUrl: string;

before(async () => {
  server = createApp().listen(0, '127.0.0.1');
  await new Promise<void>((resolve) => server.once('listening', resolve));
  const address = server.address();
  assert.ok(address && typeof address !== 'string');
  baseUrl = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  await new Promise<void>((resolve, reject) =>
    server.close((error) => (error ? reject(error) : resolve())),
  );
});

test('POST /users creates a validated user', async () => {
  const response = await fetch(`${baseUrl}/users`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name: 'Grace Hopper', email: 'grace@example.com' }),
  });
  assert.equal(response.status, 201);
  const user = (await response.json()) as { id: string; email: string; name: string };
  assert.match(user.id, /^[0-9a-f-]{36}$/);
  assert.equal(user.email, 'grace@example.com');

  const fetched = await fetch(`${baseUrl}/users/${user.id}`);
  assert.equal(fetched.status, 200);
  assert.equal(((await fetched.json()) as { name: string }).name, 'Grace Hopper');
});

test('POST /users rejects invalid input with a validation error', async () => {
  const response = await fetch(`${baseUrl}/users`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name: '', email: 'not-an-email' }),
  });
  assert.equal(response.status, 400);
  const body = (await response.json()) as { code: string; details: unknown[] };
  assert.equal(body.code, 'VALIDATION_ERROR');
  assert.ok(Array.isArray(body.details));
});

test('GET /users/:id returns 404 for unknown users', async () => {
  const response = await fetch(`${baseUrl}/users/00000000-0000-4000-8000-000000000000`);
  assert.equal(response.status, 404);
});
