// app/(admin)/_layout.tsx
import { useAuthContext } from '@/context/AuthContext';
import { Stack } from 'expo-router';
import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import AdminTabNavigator from './AdminTabNavigator';

export default function AdminLayout() {
  const { user, isLoading, isAdmin } = useAuthContext();

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#ec7f13" />
      </View>
    );
  }

  if (!user || !isAdmin) {
    return (
      <View style={styles.center}>
        <Text style={styles.deniedTitle}> Admin Access Required</Text>
        <Text style={styles.deniedText}>You need administrator privileges to access this area.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#1a1410' } }}>
        <Stack.Screen name="AdminDashboardScreen" />
        <Stack.Screen name="MenuManagementScreen" />
        <Stack.Screen name="OrderManagementScreen" />
        <Stack.Screen name="AnalyticsScreen" />
        <Stack.Screen name="Profile" />
      </Stack>
      <AdminTabNavigator />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1410' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#1a1410', padding: 20 },
  deniedTitle: { fontSize: 18, color: 'white', textAlign: 'center', marginBottom: 12 },
  deniedText: { color: '#9ca3af', textAlign: 'center' },
});