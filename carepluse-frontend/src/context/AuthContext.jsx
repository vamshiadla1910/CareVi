import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import authService from '../services/authService';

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

  const login = async (identifier, password, rememberMe) => {
    const res = await authService.login(identifier, password, rememberMe);
    setUser(res.user);
    return res;
  };

  const loginWithOtp = async (phone, code, rememberMe) => {
    const res = await authService.loginWithOtp(phone, code, rememberMe);
    setUser(res.user);
    return res;
  };

  // Creates the account only; the person signs in afterwards on the Login page
  const register = async (userData) => authService.register(userData);

  const logout = useCallback(() => {
    setUser(null);
    return authService.logout();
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
        loginWithOtp,
        register,
        requestOtp: authService.requestOtp,
        verifyRegistrationOtp: authService.verifyRegistrationOtp,
        logout,
        updateProfile,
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
