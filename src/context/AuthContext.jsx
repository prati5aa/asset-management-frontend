import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { loginApi } from '../api/authApi';

const AuthContext = createContext(null);

const readStoredUser = () => {
  try {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [user, setUser] = useState(readStoredUser);

  const persistSession = useCallback((authToken, profile) => {
    localStorage.setItem('token', authToken);
    localStorage.setItem('user', JSON.stringify(profile));
    setToken(authToken);
    setUser(profile);
  }, []);

  const login = useCallback(async (credentials) => {
    const { data } = await loginApi(credentials);
    const profile = {
      _id: data._id,
      name: data.name,
      email: data.email,
      role: data.role,
    };
    persistSession(data.token, profile);
    return profile;
  }, [persistSession]);

  const registerSession = useCallback((data) => {
    const profile = {
      _id: data._id,
      name: data.name,
      email: data.email,
      role: data.role,
    };
    persistSession(data.token, profile);
    return profile;
  }, [persistSession]);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token && user),
      login,
      registerSession,
      logout,
    }),
    [token, user, login, registerSession, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
};

export default AuthContext;
