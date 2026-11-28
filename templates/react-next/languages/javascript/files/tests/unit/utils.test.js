import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cn, formatDate, isNonEmpty, truncate } from '../../src/lib/utils.js';

test('cn drops falsy class names', () => {
  assert.equal(cn('card', undefined, null, false, 'card--wide'), 'card card--wide');
});

test('truncate only shortens long values', () => {
  assert.equal(truncate('  hello  ', 10), 'hello');
  assert.equal(truncate('abcdef', 4), 'abc…');
  assert.equal(truncate('abc', 4), 'abc');
  assert.equal(truncate('abc', 0), '');
});

test('formatDate handles invalid dates', () => {
  assert.match(formatDate('2026-01-02T00:00:00.000Z'), /2026/);
  assert.equal(formatDate('not-a-date'), 'Unknown date');
});

test('isNonEmpty rejects whitespace', () => {
  assert.equal(isNonEmpty(' value '), true);
  assert.equal(isNonEmpty('   '), false);
});
