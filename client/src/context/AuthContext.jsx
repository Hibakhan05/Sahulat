import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { TOKEN_KEY, USER_KEY } from '../api/client.js';

const AuthContext = createContext(null);

function readSession() {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    const stored = localStorage.getItem(USER_KEY);
    const user = stored ? JSON.parse(stored) : null;
    if (!token || !user || typeof user !== 'object' || typeof user.role !== 'string') {
      localStorage.removeItem(USER_KEY);
      localStorage.removeItem(TOKEN_KEY);
      return { token: null, user: null };
    }
    return { token, user };
  } catch {
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(TOKEN_KEY);
    return { token: null, user: null };
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession);
  const { token, user } = session;

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setSession({ token: null, user: null });
  }, []);

  useEffect(() => {
    window.addEventListener('sahulat:auth-expired', logout);
    return () => window.removeEventListener('sahulat:auth-expired', logout);
  }, [logout]);

  const login = useCallback((session) => {
    localStorage.setItem(TOKEN_KEY, session.token);
    localStorage.setItem(USER_KEY, JSON.stringify(session.user));
    setSession({ token: session.token, user: session.user });
  }, []);

  const updateUser = useCallback((user) => {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    setSession((current) => ({ ...current, user }));
  }, []);

  const value = useMemo(
    () => ({ token, user, isAuthenticated: Boolean(token && user), login, logout, updateUser }),
    [token, user, login, logout, updateUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
