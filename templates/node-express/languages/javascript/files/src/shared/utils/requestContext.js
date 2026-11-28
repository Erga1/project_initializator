import { AsyncLocalStorage } from 'node:async_hooks';
import { randomUUID } from 'node:crypto';

const storage = new AsyncLocalStorage();

export function createRequestId() {
  return randomUUID();
}

export function withRequestId(requestId, callback) {
  return storage.run({ requestId }, callback);
}

export function getRequestId() {
  return storage.getStore()?.requestId ?? null;
}
