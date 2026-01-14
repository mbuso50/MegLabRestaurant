import React, { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useRouter, useSegments } from 'expo-router';
import { useAuth } from '../context/AuthContext';

export function AuthGuard({ children }: { children: React.ReactNode }) {
    const { user, userData, isLoading } = useAuth();
    const segments = useSegments();
    const router = useRouter();

    useEffect(() => {
        if (isLoading) return;

        const inAuthGroup = segments[0] === '(auth)';
        const inUserGroup = segments[0] === '(user)';
        const inAdminGroup = segments[0] === '(admin)';

        if (!user && !inAuthGroup) {
            // Redirect to login if not authenticated
            router.replace('/(auth)/LoginScreen');
        } else if (user && inAuthGroup) {
            // Redirect from auth pages if already logged in
            // Use userData.role instead of user.role
            if (userData?.role === 'admin') {
                router.replace('/(admin)/AdminDashboardScreen');
            } else {
                router.replace('/(user)/HomeScreen');
            }
        } else if (user && inAdminGroup && userData?.role !== 'admin') {
            // Redirect non-admins from admin pages
            router.replace('/(user)/HomeScreen');
        } else if (user && inUserGroup && userData?.role === 'admin') {
            // Optional: Redirect admins from user pages
            router.replace('/(admin)/AdminDashboardScreen');
        }
    }, [user, userData, isLoading, segments]);

    if (isLoading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#ec7f13" />
            </View>
        );
    }

    return <>{children}</>;
}

const styles = StyleSheet.create({
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#221910',
    },
});