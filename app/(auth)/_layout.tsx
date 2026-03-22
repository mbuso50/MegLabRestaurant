// app/(auth)/_layout.tsx
import { Stack } from 'expo-router';

export default function AuthLayout() {
    return (
        <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
            <Stack.Screen name="WelcomeScreen" />
            <Stack.Screen name="LoginScreen" />
            <Stack.Screen name="RegisterScreen" />
            <Stack.Screen name="ForgotPasswordScreen" />
        </Stack>
    );
}