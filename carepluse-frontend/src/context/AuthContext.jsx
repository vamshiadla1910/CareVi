import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import authService from '../services/authService';
import { APP_EVENTS } from '../app/config/storageKeys';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Start from the stored user so pages render immediately, then confirm with the backend.
  const [user, setUser] = useState(authService.getCurrentUser());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    if (!authService.getCurrentUser()) {
      setLoading(false);
      return undefined;
    }
    authService.fetchCurrentUser().then((current) => {
      if (!active) return;
      setUser(current);
      setLoading(false);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const handleSessionExpired = () => setUser(null);
    window.addEventListener(APP_EVENTS.SESSION_EXPIRED, handleSessionExpired);
    return () => window.removeEventListener(APP_EVENTS.SESSION_EXPIRED, handleSessionExpired);
  }, []);

  const login = async (identifier, password, rememberMe) => {
    const res = await authService.login(identifier, password, rememberMe);
    setUser(res.user);
    return res;
  };

  const adminLogin = async (identifier, password, rememberMe) => {
    const res = await authService.adminLogin(identifier, password, rememberMe);
    setUser(res.user);
    return res;
  };

  // Creates the account only; the person signs in afterwards on the Login page
  const register = async (userData) => authService.register(userData);

  const logout = useCallback(() => {
    setUser(null);
    return authService.logout();
  }, []);

  // Reload the signed-in user's profile from the server (e.g. when a profile page opens)
  const refreshUser = useCallback(async () => {
    const current = await authService.fetchCurrentUser();
    setUser(current);
    return current;
  }, []);

  const updateProfile = async (updatedData) => {
    const updated = await authService.updateProfile(updatedData);
    setUser(updated);
    return updated;
  };

  const role = user?.role || 'user';

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        isAuthenticated: Boolean(user),
        login,
        adminLogin,
        register,
        logout,
        updateProfile,
        refreshUser,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
