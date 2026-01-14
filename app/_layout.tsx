import { Stack } from 'expo-router';
import { AuthProvider } from '../src/context/AuthContext';
import { CartProvider } from '../src/context/CartContext'; // Single import
import { AuthGuard } from '../src/components/AuthGuard';
import { ErrorBoundary } from '../src/components/ErrorBoundary';
import { PerformanceMonitor } from '../src/components/PerformanceMonitor';
import { ResponsiveProvider } from '../src/context/ResponsiveContext';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Platform, StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function RootLayout() {
  return (
    <ErrorBoundary>
      <PerformanceMonitor>
        <SafeAreaProvider>
          <ResponsiveProvider>
            <AuthProvider>
              <CartProvider>
                <GestureHandlerRootView style={{ flex: 1 }}>
                  <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
                  <AuthGuard>
                    <Stack>
                      <Stack.Screen
                        name="(auth)"
                        options={{ headerShown: false }}
                      />
                      <Stack.Screen
                        name="(user)"
                        options={{ headerShown: false }}
                      />
                      <Stack.Screen
                        name="(admin)"
                        options={{ headerShown: false }}
                      />
                      <Stack.Screen
                        name="(orders)"
                        options={{ headerShown: false }}
                      />
                      <Stack.Screen
                        name="(shared)"
                        options={{ headerShown: false }}
                      />
                    </Stack>
                  </AuthGuard>
                </GestureHandlerRootView>
              </CartProvider>
            </AuthProvider>
          </ResponsiveProvider>
        </SafeAreaProvider>
      </PerformanceMonitor>
    </ErrorBoundary>
  );
}