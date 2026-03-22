import { useState, useCallback, useEffect } from 'react';
import { User as FirebaseUser, onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/config/firebase';
import { ServiceFactory } from '@/services';
import { User as CustomUser } from '@/types';  // Renamed to CustomUser
import { useSafeFetch } from './useSafeFetch';

export const useAuth = () => {
    const [authService] = useState(() => ServiceFactory.getAuthService());
    const { data: userData, loading, error, fetchData, setData, reset } = useSafeFetch<CustomUser | null>(null);
    const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);

    // Listen to Firebase auth state changes
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            setFirebaseUser(user);

            // If user is logged in, fetch your custom user data
            if (user) {
                authService.getCached().then(cachedUser => {
                    if (cachedUser) {
                        setData(cachedUser);
                    }
                });
            } else {
                setData(null);
            }
        });

        return unsubscribe;
    }, [authService, setData]);

    const register = useCallback(async (data: any) => {
        return await fetchData(
            () => authService.register(data),
            { successMessage: 'Registration successful!' }
        );
    }, [authService, fetchData]);

    const login = useCallback(async (email: string, password: string) => {
        return await fetchData(
            () => authService.login({ email, password }),
            { successMessage: 'Login successful!' }
        );
    }, [authService, fetchData]);

    const logout = useCallback(async () => {
        await authService.logout();
        reset();
        setFirebaseUser(null);
    }, [authService, reset]);

    const checkAuth = useCallback(async () => {
        try {
            const cachedUser = await authService.getCached();
            if (cachedUser) {
                setData(cachedUser);
            }
        } catch (error) {
            console.error('Auth check failed:', error);
        }
    }, [authService, setData]);

    const updateProfile = useCallback(async (updates: any) => {
        return await fetchData(
            () => authService.updateProfile(updates),
            { successMessage: 'Profile updated successfully!' }
        );
    }, [authService, fetchData]);

    useEffect(() => {
        checkAuth();
    }, []);

    return {
        user: userData,           // Return CustomUser, not FirebaseUser
        firebaseUser: firebaseUser, // Keep FirebaseUser separate if needed
        loading,
        error,
        register,
        login,
        logout,
        checkAuth,
        updateProfile,
        isAuthenticated: !!firebaseUser,
    };
};