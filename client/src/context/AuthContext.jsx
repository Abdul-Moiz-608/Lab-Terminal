/**
 * Q2/Q6 - Authentication context.
 * Holds the logged-in customer for the whole React app. On first
 * load it asks the server "who am I?" (GET /api/auth/me) so a page
 * refresh keeps the user logged in as long as the session cookie
 * is valid.
 */
import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .me()
      .then((res) => setUser(res.data))
      .catch(() => setUser(null)) // 401 = simply not logged in
      .finally(() => setLoading(false));
  }, []);

  async function login(email, password) {
    const res = await api.login({ email, password });
    setUser(res.data);
    return res.data;
  }

  async function register(name, email, password) {
    const res = await api.register({ name, email, password });
    setUser(res.data);
    return res.data;
  }

  async function logout() {
    await api.logout();
    setUser(null);
  }

  const value = {
    user,
    loading,
    isAdmin: user?.role === 'admin',
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>');
  return context;
}
