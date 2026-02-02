import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api, Planter } from './api';

interface AuthContextType {
  planter: Planter | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateShift: (shift: number) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const TOKEN_KEY = 'treeplanterz_token';
const PLANTER_KEY = 'treeplanterz_planter';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [planter, setPlanter] = useState<Planter | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadStoredAuth();
  }, []);

  const loadStoredAuth = async () => {
    try {
      const savedToken = await AsyncStorage.getItem(TOKEN_KEY);
      const savedPlanter = await AsyncStorage.getItem(PLANTER_KEY);

      if (savedToken && savedPlanter) {
        const planterData = JSON.parse(savedPlanter);
        setToken(savedToken);
        setPlanter(planterData);
        api.setToken(savedToken);
      }
    } catch (error) {
      console.error('Failed to load auth:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    const response = await api.login(email, password);
    setToken(response.token);
    setPlanter(response.planter);
    api.setToken(response.token);
    await AsyncStorage.setItem(TOKEN_KEY, response.token);
    await AsyncStorage.setItem(PLANTER_KEY, JSON.stringify(response.planter));
  };

  const signup = async (name: string, email: string, password: string) => {
    const response = await api.signup(name, email, password);
    setToken(response.token);
    setPlanter(response.planter);
    api.setToken(response.token);
    await AsyncStorage.setItem(TOKEN_KEY, response.token);
    await AsyncStorage.setItem(PLANTER_KEY, JSON.stringify(response.planter));
  };

  const logout = async () => {
    setToken(null);
    setPlanter(null);
    api.setToken(null);
    await AsyncStorage.removeItem(TOKEN_KEY);
    await AsyncStorage.removeItem(PLANTER_KEY);
  };

  const updateShift = async (shift: number) => {
    const response = await api.updateShift(shift);
    const updatedPlanter = { ...planter!, shift: response.shift };
    setPlanter(updatedPlanter);
    setToken(response.token);
    api.setToken(response.token);
    await AsyncStorage.setItem(TOKEN_KEY, response.token);
    await AsyncStorage.setItem(PLANTER_KEY, JSON.stringify(updatedPlanter));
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
