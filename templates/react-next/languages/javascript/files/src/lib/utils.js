/** Join truthy class names without leaving stray spaces. */
export function cn(...values) {
  return values.filter(Boolean).join(' ');
}

/** Shorten long labels while keeping them readable. */
export function truncate(value, maxLength) {
  if (maxLength < 1) return '';
  const clean = value.trim();
  if (clean.length <= maxLength) return clean;
  return `${clean.slice(0, Math.max(0, maxLength - 1)).trimEnd()}…`;
}

/** Format an ISO date, returning a stable fallback for invalid input. */
export function formatDate(value, locale = 'en-US') {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Unknown date';
  return new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(date);
}

/** Reject strings that contain only whitespace. */
export function isNonEmpty(value) {
  return value.trim().length > 0;
}
