import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GET } from '../../src/app/api/health/route';
import type { HealthResponse } from '../../src/types';

test('health route returns a structured status payload', async () => {
  const response = await GET();
  assert.equal(response.status, 200);

  const body = (await response.json()) as HealthResponse;
  assert.equal(body.status, 'ok');
  assert.ok(body.appName);
  assert.equal(Number.isNaN(Date.parse(body.timestamp)), false);
});
