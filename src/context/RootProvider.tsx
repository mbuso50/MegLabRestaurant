// src/context/RootProvider.tsx
import React, { ReactNode } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ResponsiveProvider } from './ResponsiveContext';
import { AuthProvider } from './AuthContext';
import { CartProvider } from './CartContext';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { PerformanceMonitor } from '@/components/PerformanceMonitor';

interface RootProviderProps {
  children: ReactNode;
}

export const RootProvider: React.FC<RootProviderProps> = ({ children }) => {
  return (
    <ErrorBoundary>
      <PerformanceMonitor>
        <SafeAreaProvider>
          <ResponsiveProvider>
            <AuthProvider>
              <CartProvider>
                <GestureHandlerRootView style={{ flex: 1 }}>
                  {children}
                </GestureHandlerRootView>
              </CartProvider>
            </AuthProvider>
          </ResponsiveProvider>
        </SafeAreaProvider>
      </PerformanceMonitor>
    </ErrorBoundary>
  );
};