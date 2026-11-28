import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import * as authService from '../services/authService';
import type { AuthContextValue, Credentials, Session } from '../types';

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [status, setStatus] = useState<AuthContextValue['status']>('idle');
  const [error, setError] = useState<string | null>(null);

  const signIn = useCallback(async (credentials: Credentials): Promise<Session> => {
    setStatus('loading');
    setError(null);
    try {
      const nextSession = await authService.signIn(credentials);
      setSession(nextSession);
      setStatus('authenticated');
      return nextSession;
    } catch (cause) {
      setStatus('error');
      setError(cause instanceof Error ? cause.message : 'Unable to sign in.');
      throw cause;
    }
  }, []);

  const signOut = useCallback(() => {
    setSession(null);
    setStatus('idle');
    setError(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ session, status, error, signIn, signOut }),
    [session, status, error, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside an AuthProvider.');
  return context;
}
