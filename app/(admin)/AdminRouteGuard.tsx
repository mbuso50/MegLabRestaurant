// app/(admin)/AdminRouteGuard.tsx
import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../src/context/AuthContext';

interface AdminRouteGuardProps {
    children: React.ReactNode;
}

export default function AdminRouteGuard({ children }: AdminRouteGuardProps) {
    const { userData, isLoading } = useAuth();
    const router = useRouter();
    const [isChecking, setIsChecking] = useState(true);

    useEffect(() => {
        if (!isLoading) {
            if (!userData) {
                // No user logged in
                console.log('No user data, redirecting to login');
                router.replace('/(auth)/LoginScreen');
            } else if (userData.role !== 'admin') {
                // User is not admin
                console.log('User is not admin, redirecting to user home');
                router.replace('/(user)/HomeScreen');
            }
            setIsChecking(false);
        }
    }, [userData, isLoading]);

    if (isLoading || isChecking) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#221910' }}>
                <ActivityIndicator size="large" color="#ec7f13" />
                <Text style={{ color: 'white', marginTop: 16 }}>Checking admin privileges...</Text>
            </View>
        );
    }

    if (!userData || userData.role !== 'admin') {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#221910' }}>
                <ActivityIndicator size="large" color="#ec7f13" />
                <Text style={{ color: 'white', marginTop: 16 }}>Redirecting...</Text>
            </View>
        );
    }

    return <>{children}</>;
}