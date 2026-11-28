import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import * as authService from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState(null);

  const signIn = useCallback(async (credentials) => {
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

  const value = useMemo(
    () => ({ session, status, error, signIn, signOut }),
    [session, status, error, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside an AuthProvider.');
  return context;
}
