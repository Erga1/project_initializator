export const theme = {
  colors: {
    background: '#f8fafc',
    surface: '#ffffff',
    text: '#0f172a',
    muted: '#64748b',
    primary: '#2563eb',
    primaryContrast: '#ffffff',
    border: '#e2e8f0',
    danger: '#dc2626',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
  },
  radius: {
    sm: 8,
    md: 12,
    pill: 999,
  },
  typography: {
    title: { fontSize: 24, fontWeight: '700', color: '#0f172a' },
    subtitle: { fontSize: 14, color: '#64748b' },
    body: { fontSize: 16, color: '#0f172a' },
    caption: { fontSize: 12, color: '#64748b' },
  },
} as const;
