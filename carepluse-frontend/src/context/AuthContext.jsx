import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import authService from '../services/authService';
import adminAuthService from '../services/adminAuthService';
import { APP_EVENTS } from '../app/config/storageKeys';

const AuthContext = createContext(null);
const SESSION_SERVICES = {
  true: {
    getCurrent: adminAuthService.getCurrentAdmin,
    fetchCurrent: adminAuthService.fetchCurrentAdmin,
    logout: adminAuthService.logoutAdmin,
    updateProfile: adminAuthService.updateAdminProfile,
  },
  false: {
    getCurrent: authService.getCurrentUser,
    fetchCurrent: authService.fetchCurrentUser,
    logout: authService.logout,
    updateProfile: authService.updateProfile,
  },
};

function activeAuthService(adminRoute) {
  return SESSION_SERVICES[adminRoute];
}

export function AuthProvider({ children }) {
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith('/admin');
  const sessionService = activeAuthService(isAdminRoute);
  const [user, setUser] = useState(sessionService.getCurrent());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    sessionService.fetchCurrent().then((current) => {
        ({ true: () => setUser(current), false: () => null })[active]();
      }).finally(() => {
        ({ true: () => setLoading(false), false: () => null })[active]();
      });
    return () => { active = false; };
  }, [sessionService]);

  useEffect(() => {
    const handleSessionExpired = () => ({
      true: () => null,
      false: () => setUser(null),
    }[isAdminRoute]());
    const handleAdminSessionExpired = () => ({
      true: () => setUser(null),
      false: () => null,
    }[isAdminRoute]());
    window.addEventListener(APP_EVENTS.SESSION_EXPIRED, handleSessionExpired);
    window.addEventListener(APP_EVENTS.ADMIN_SESSION_EXPIRED, handleAdminSessionExpired);
    return () => {
      window.removeEventListener(APP_EVENTS.SESSION_EXPIRED, handleSessionExpired);
      window.removeEventListener(APP_EVENTS.ADMIN_SESSION_EXPIRED, handleAdminSessionExpired);
    };
  }, [isAdminRoute]);

  const login = async (identifier, password, rememberMe) => {
    const response = await authService.login(identifier, password, rememberMe);
    setUser(response.user);
    return response;
  };

  const adminLogin = async (identifier, password, rememberMe) => {
    const response = await adminAuthService.adminLogin(identifier, password, rememberMe);
    setUser(response.user);
    return response;
  };

  const register = async (userData) => authService.register(userData);

  const logout = useCallback(() => {
    setUser(null);
    return sessionService.logout();
  }, [sessionService]);

  const adminLogout = useCallback(() => {
    setUser(null);
    return adminAuthService.logoutAdmin();
  }, []);

  const refreshUser = useCallback(async () => {
    const current = await sessionService.fetchCurrent();
    setUser(current);
    return current;
  }, [sessionService]);

  const updateProfile = async (updatedData) => {
    const updated = await sessionService.updateProfile(updatedData);
    setUser(updated);
    return updated;
  };

  const updateAdminProfile = async (updatedData) => {
    const updated = await adminAuthService.updateAdminProfile(updatedData);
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
        adminLogout,
        updateProfile,
        updateAdminProfile,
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
  return {
    true: () => context,
    false: () => { throw new Error('useAuth must be used within an AuthProvider'); },
  }[Boolean(context)]();
}
