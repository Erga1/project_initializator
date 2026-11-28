export type AuthStatus = 'idle' | 'loading' | 'authenticated' | 'error';

export interface AuthUser {
  id: string;
  email: string;
  displayName?: string;
}

export interface Credentials {
  email: string;
  password: string;
}

export interface Session {
  token: string;
  user: AuthUser;
}

export interface AuthContextValue {
  session: Session | null;
  status: AuthStatus;
  error: string | null;
  signIn: (credentials: Credentials) => Promise<Session>;
  signOut: () => void;
}
