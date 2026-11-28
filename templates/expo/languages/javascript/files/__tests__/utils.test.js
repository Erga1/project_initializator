import { formatDate, truncate } from '../src/shared/utils/format';
import { isNonEmpty, isValidEmail } from '../src/shared/utils/validate';

describe('format helpers', () => {
  it('formats dates and handles invalid input', () => {
    expect(formatDate('2024-01-02T00:00:00Z')).toMatch(/2024/);
    expect(formatDate('not-a-date')).toBe('Unknown date');
  });

  it('truncates only long values', () => {
    expect(truncate('abcdef', 4)).toBe('abc…');
    expect(truncate('abc', 4)).toBe('abc');
  });
});

describe('validation helpers', () => {
  it('validates email addresses', () => {
    expect(isValidEmail(' user@example.com ')).toBe(true);
    expect(isValidEmail('user@example')).toBe(false);
  });

  it('rejects blank strings', () => {
    expect(isNonEmpty(' value ')).toBe(true);
    expect(isNonEmpty('   ')).toBe(false);
  });
});
