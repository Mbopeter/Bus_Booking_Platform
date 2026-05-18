'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { User, AuthState, LoginCredentials, AuthResponse } from '@/types';
import api from '@/lib/api';

interface AuthContextType extends AuthState {
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: true,
  });

  // Bootstrap auth from localStorage
  useEffect(() => {
    const token = localStorage.getItem('busconnect_token');
    const userStr = localStorage.getItem('busconnect_user');

    if (token && userStr) {
      try {
        const user: User = JSON.parse(userStr);
        setState({ user, token, isAuthenticated: true, isLoading: false });
      } catch {
        setState((s) => ({ ...s, isLoading: false }));
      }
    } else {
      setState((s) => ({ ...s, isLoading: false }));
    }
  }, []);

  const login = useCallback(async (credentials: LoginCredentials) => {
    const { data } = await api.post<AuthResponse>('/auth/login', credentials);
    const { token, user } = data;

    localStorage.setItem('busconnect_token', token);
    localStorage.setItem('busconnect_user', JSON.stringify(user));

    setState({ user, token, isAuthenticated: true, isLoading: false });
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('busconnect_token');
    localStorage.removeItem('busconnect_refresh_token');
    localStorage.removeItem('busconnect_user');
    setState({ user: null, token: null, isAuthenticated: false, isLoading: false });
    window.location.href = '/auth/login';
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const { data } = await api.get<{ user: User }>('/auth/me');
      const user = data.user;
      localStorage.setItem('busconnect_user', JSON.stringify(user));
      setState((s) => ({ ...s, user }));
    } catch {
      logout();
    }
  }, [logout]);

  return (
    <AuthContext.Provider value={{ ...state, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
