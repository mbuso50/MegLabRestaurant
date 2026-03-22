// src/context/AuthContext.tsx
import React, { createContext, ReactNode, useContext } from 'react';
import { useAuth as useAuthHook } from '../hooks/useAuth';
import { ServiceFactory } from '../services/ServiceFactory';
import { User } from '../types';

export interface AuthContextType {
  user: User | null;
  userData: User | null;
  isLoading: boolean;
  isAdmin: boolean;
  error: string | null;
  clearError: () => void;
  resetPassword: (email: string) => Promise<void>;
  login: (email: string, password: string) => Promise<User | null>;
  register: (data: any) => Promise<User | null>;
  logout: () => Promise<void>;
  updateProfile: (updates: any) => Promise<User | null>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const {
    user,
    loading,
    error,
    register,
    login,
    logout,
    updateProfile,
  } = useAuthHook();

  const resetPassword = async (email: string): Promise<void> => {
    const authService = ServiceFactory.getAuthService();
    await authService.resetPassword(email);
  };

  const clearError = () => {
    console.log('clearError called');
  };

  const contextValue: AuthContextType = {
    user: user || null,
    userData: user || null,
    isLoading: loading,
    isAdmin: user?.role === 'admin' || false,
    error,
    clearError,
    resetPassword,
    login,
    register,
    logout,
    updateProfile,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuthContext = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuthContext must be used within AuthProvider');
  }
  return context;
};

export const useAuth = useAuthContext;