import { createContext, useMemo, useState } from 'react';
import { env } from '@/lib/env';

export const AppConfigContext = createContext({
  appName: env.appName,
  theme: 'light',
  setTheme: () => undefined,
});

export function AppProviders({ children }) {
  const [theme, setTheme] = useState('light');
  const value = useMemo(() => ({ appName: env.appName, theme, setTheme }), [theme]);

  return <AppConfigContext.Provider value={value}>{children}</AppConfigContext.Provider>;
}
