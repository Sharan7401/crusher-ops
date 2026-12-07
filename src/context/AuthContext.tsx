import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiFetch, getToken, setToken } from '../api/client';

export interface AuthUser {
  userId: string;
  email: string;
  name: string;
  role: string;
  category: 'Admin' | 'Manager' | 'Employee';
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  login: (email: string, password: string, selectedRole?: 'Admin' | 'Manager') => Promise<void>;
  register: (name: string, email: string, password: string, category: 'Admin' | 'Manager' | 'Employee') => Promise<void>;
  switchRole: (role: 'Admin' | 'Manager') => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setLoading(false);
      return;
    }
    apiFetch<{ user: AuthUser }>('/api/auth/me')
      .then((res) => setUser(res.user))
      .catch(() => {
        setToken(null);
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (email: string, password: string, selectedRole?: 'Admin' | 'Manager') => {
    const res = await apiFetch<{ token: string; user: AuthUser }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password, selectedRole }),
    });
    setToken(res.token);
    setUser(res.user);
  };

  const register = async (name: string, email: string, password: string, category: 'Admin' | 'Manager' | 'Employee') => {
    const res = await apiFetch<{ token: string; user: AuthUser }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, category }),
    });
    setToken(res.token);
    setUser(res.user);
  };

  const switchRole = async (role: 'Admin' | 'Manager') => {
    const res = await apiFetch<{ token: string; user: AuthUser }>('/api/auth/switch-role', {
      method: 'POST',
      body: JSON.stringify({ role }),
    });
    setToken(res.token);
    setUser(res.user);
  };

  const logout = () => {
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, switchRole, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
