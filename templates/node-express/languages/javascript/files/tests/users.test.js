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

test('POST /users creates a validated user', async () => {
  const response = await fetch(`${baseUrl}/users`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name: 'Ada Lovelace', email: 'ada@example.com' }),
  });
  assert.equal(response.status, 201);
  const user = await response.json();
  assert.match(user.id, /^[0-9a-f-]{36}$/);
  assert.equal(user.email, 'ada@example.com');

  const fetched = await fetch(`${baseUrl}/users/${user.id}`);
  assert.equal(fetched.status, 200);
  assert.equal((await fetched.json()).name, 'Ada Lovelace');
});

test('POST /users rejects invalid input with a validation error', async () => {
  const response = await fetch(`${baseUrl}/users`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name: '', email: 'not-an-email' }),
  });
  assert.equal(response.status, 400);
  const body = await response.json();
  assert.equal(body.code, 'VALIDATION_ERROR');
  assert.ok(Array.isArray(body.details));
});

test('GET /users/:id returns 404 for unknown users', async () => {
  const response = await fetch(`${baseUrl}/users/00000000-0000-4000-8000-000000000000`);
  assert.equal(response.status, 404);
});
