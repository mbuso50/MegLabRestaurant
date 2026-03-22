// src/components/AuthGuard.tsx
import { useAuthContext } from '@/context/AuthContext';
import { useRouter, useSegments } from 'expo-router';
import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, userData, isLoading } = useAuthContext();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    const inAuth = segments[0] === '(auth)';
    const inAdmin = segments[0] === '(admin)';
    const inOrders = segments[0] === '(orders)';

    if (!user && !inAuth) {
      router.replace('/(auth)/WelcomeScreen');
    } else if (user && inAuth) {
      if (userData?.role === 'admin') {
        router.replace('/(admin)/AdminDashboardScreen');
      } else {
        router.replace('/(user)/HomeScreen');
      }
    } else if (user && inAdmin && userData?.role !== 'admin') {
      router.replace('/(user)/HomeScreen');
    } else if (!user && inOrders) {
      router.replace('/(auth)/LoginScreen');
    }
  }, [user, userData, isLoading, segments]);

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#ec7f13" />
      </View>
    );
  }

  return <>{children}</>;
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#221910',
  },
});