// app/_layout.tsx
import { AuthGuard } from '@/components/AuthGuard';
import { RootProvider } from '@/context/RootProvider';
import { Stack } from 'expo-router';
import { StatusBar } from 'react-native';

export default function RootLayout() {
  return (
    <RootProvider>
      <StatusBar barStyle="light-content" backgroundColor="#221910" />
      <AuthGuard>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(user)" />
          <Stack.Screen name="(admin)" />
          <Stack.Screen name="(orders)" />
          <Stack.Screen name="(shared)" />
          <Stack.Screen name="index" />
        </Stack>
      </AuthGuard>
    </RootProvider>
  );
}