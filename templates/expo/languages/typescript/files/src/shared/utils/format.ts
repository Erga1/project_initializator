export function formatDate(value: string | number | Date): string {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return 'Unknown date';
  return new Intl.DateTimeFormat('en', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date);
}

export function truncate(value: string, maxLength = 80): string {
  if (maxLength < 1) return '';
  return value.length <= maxLength ? value : `${value.slice(0, maxLength - 1)}…`;
}
