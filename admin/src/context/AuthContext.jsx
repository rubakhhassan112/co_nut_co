import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { fetchMe, login as apiLogin, logout as apiLogout } from '../api/auth';
import { tokenStorage, setUnauthorizedHandler } from '../utils/api';

const AuthContext = createContext();

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const clearSession = useCallback(() => {
    apiLogout();
    setUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => clearSession());
  }, [clearSession]);

  useEffect(() => {
    const boot = async () => {
      if (!tokenStorage.getAccess()) {
        setLoading(false);
        return;
      }
      try {
        const me = await fetchMe();
        setUser(me);
      } catch {
        clearSession();
      } finally {
        setLoading(false);
      }
    };
    boot();
  }, [clearSession]);

  const login = async (username, password) => {
    const loggedInUser = await apiLogin(username, password);
    setUser(loggedInUser);
    return loggedInUser;
  };

  const logout = () => clearSession();

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};
