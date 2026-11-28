export function cn(...values) {
  return values.filter(Boolean).join(' ');
}

export function formatDate(value, locale = 'en') {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(date);
}
