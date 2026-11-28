import { createContext, useMemo, useState, type ReactNode } from 'react';
import { env } from '@/lib/env';

export type Theme = 'light' | 'dark';

export interface AppConfig {
  appName: string;
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

export const AppConfigContext = createContext<AppConfig>({
  appName: env.appName,
  theme: 'light',
  setTheme: () => undefined,
});

export function AppProviders({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>('light');
  const value = useMemo<AppConfig>(() => ({ appName: env.appName, theme, setTheme }), [theme]);

  return <AppConfigContext.Provider value={value}>{children}</AppConfigContext.Provider>;
}
