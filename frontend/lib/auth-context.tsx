'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { api } from './api';

interface Planter {
  id: string;
  name: string;
  email: string;
  shift: number;
}

interface AuthContextType {
  planter: Planter | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  updateShift: (shift: number) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const TOKEN_KEY = 'treeplanterz_token';
const PLANTER_KEY = 'treeplanterz_planter';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [planter, setPlanter] = useState<Planter | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load auth state from localStorage on mount
  useEffect(() => {
    const savedToken = localStorage.getItem(TOKEN_KEY);
    const savedPlanter = localStorage.getItem(PLANTER_KEY);

    if (savedToken && savedPlanter) {
      try {
        const planterData = JSON.parse(savedPlanter);
        setToken(savedToken);
        setPlanter(planterData);
        api.setToken(savedToken);
      } catch {
        // Invalid stored data, clear it
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(PLANTER_KEY);
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    const response = await api.login(email, password);
    setToken(response.token);
    setPlanter(response.planter);
    api.setToken(response.token);
    localStorage.setItem(TOKEN_KEY, response.token);
    localStorage.setItem(PLANTER_KEY, JSON.stringify(response.planter));
  };

  const signup = async (name: string, email: string, password: string) => {
    const response = await api.signup(name, email, password);
    setToken(response.token);
    setPlanter(response.planter);
    api.setToken(response.token);
    localStorage.setItem(TOKEN_KEY, response.token);
    localStorage.setItem(PLANTER_KEY, JSON.stringify(response.planter));
  };

  const logout = () => {
    setToken(null);
    setPlanter(null);
    api.setToken('');
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(PLANTER_KEY);
  };

  const updateShift = async (shift: number) => {
    const response = await api.updateShift(shift);
    const updatedPlanter = { ...planter!, shift: response.shift };
    setPlanter(updatedPlanter);
    setToken(response.token);
    api.setToken(response.token);
    localStorage.setItem(TOKEN_KEY, response.token);
    localStorage.setItem(PLANTER_KEY, JSON.stringify(updatedPlanter));
  };

  return (
    <AuthContext.Provider value={{ planter, token, isLoading, login, signup, logout, updateShift }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
