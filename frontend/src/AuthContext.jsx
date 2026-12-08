import React, { createContext, useCallback, useContext, useState } from 'react';

const AuthContext = createContext(null);
const key = 'medislot.session';

function readSession() {
  try {
    return JSON.parse(sessionStorage.getItem(key));
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession);
  const login = useCallback(({ user, token }) => {
    const next = { user, token, role: user.role };
    sessionStorage.setItem(key, JSON.stringify(next));
    setSession(next);
  }, []);
  const logout = useCallback(() => {
    sessionStorage.removeItem(key);
    setSession(null);
  }, []);
  const { user = null, token = null, role = null } = session ?? {};
  return <AuthContext.Provider value={{ user, token, role, login, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
