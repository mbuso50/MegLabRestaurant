import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { AuthUserData } from '../types';
import { AuthService } from '../services/AuthService';
import { StorageService } from '../services/StorageService';

export interface AuthContextValue {
    user: User | null;
    userData: AuthUserData | null;
    isLoading: boolean;
    isAdmin: boolean;
    authService: AuthService;
    refreshUserData: () => Promise<void>;
    // Add explicit register function
    register: (data: {
        email: string;
        password: string;
        displayName: string;
        firstName: string;
        lastName: string;
        phone: string;
        address?: {
            street: string;
            city: string;
            postalCode: string;
        };
    }) => Promise<AuthUserData>;
    login: (email: string, password: string) => Promise<AuthUserData>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [userData, setUserData] = useState<AuthUserData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isAdmin, setIsAdmin] = useState(false);

    const authService = new AuthService();
    const storageService = StorageService.getInstance();

    const refreshUserData = async () => {
        if (auth.currentUser) {
            try {
                const userDocRef = doc(db, 'users', auth.currentUser.uid);
                const userDoc = await getDoc(userDocRef);
                if (userDoc.exists()) {
                    const data = userDoc.data() as AuthUserData;
                    setUserData(data);
                    setIsAdmin(data.role === 'admin');
                    await storageService.set('user', data);
                }
            } catch (error) {
                console.error('Error refreshing user data:', error);
            }
        }
    };

    // Explicit register function
    const register = async (data: {
        email: string;
        password: string;
        displayName: string;
        firstName: string;
        lastName: string;
        phone: string;
        address?: {
            street: string;
            city: string;
            postalCode: string;
        };
    }): Promise<AuthUserData> => {
        setIsLoading(true);
        try {
            console.log('AuthContext: Starting registration...', data.email);
            const result = await authService.register({
                ...data,
                role: 'user' // Default role
            });

            console.log('AuthContext: Registration successful', result);
            setUserData(result);
            setUser(auth.currentUser);
            setIsAdmin(false);

            return result;
        } catch (error: any) {
            console.error('AuthContext: Registration failed:', error);
            throw error;
        } finally {
            setIsLoading(false);
        }
    };

    // Explicit login function
    const login = async (email: string, password: string): Promise<AuthUserData> => {
        setIsLoading(true);
        try {
            console.log('AuthContext: Starting login...', email);
            const result = await authService.login(email, password);

            setUserData(result);
            setUser(auth.currentUser);
            setIsAdmin(result.role === 'admin');

            return result;
        } catch (error: any) {
            console.error('AuthContext: Login failed:', error);
            throw error;
        } finally {
            setIsLoading(false);
        }
    };

    // Explicit logout function
    const logout = async (): Promise<void> => {
        setIsLoading(true);
        try {
            await authService.logout();
            setUser(null);
            setUserData(null);
            setIsAdmin(false);
        } catch (error: any) {
            console.error('AuthContext: Logout failed:', error);
            throw error;
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            console.log('Auth state changed:', firebaseUser?.email);
            setUser(firebaseUser);

            if (firebaseUser) {
                try {
                    // Load from cache first for better UX
                    const cachedUser = await storageService.get<AuthUserData>('user');
                    if (cachedUser) {
                        setUserData(cachedUser);
                        setIsAdmin(cachedUser.role === 'admin');
                    }

                    // Then fetch fresh data
                    const freshUserData = await authService.fetchUserData(firebaseUser);
                    setUserData(freshUserData);
                    setIsAdmin(freshUserData.role === 'admin');
                    await storageService.set('user', freshUserData);
                } catch (error) {
                    console.error('Error loading user data:', error);
                }
            } else {
                setUserData(null);
                setIsAdmin(false);
                await storageService.remove('user');
            }

            setIsLoading(false);
        });

        return unsubscribe;
    }, []);

    const contextValue: AuthContextValue = {
        user,
        userData,
        isLoading,
        isAdmin,
        authService,
        refreshUserData,
        register,
        login,
        logout
    };

    return (
        <AuthContext.Provider value={contextValue}>
            {children}
        </AuthContext.Provider>
    );
}

// Custom hook that provides typed access
export function useAuth(): AuthContextValue {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
}

// Convenience hooks for specific actions
export function useAuthActions(): AuthService {
    const { authService } = useAuth();
    return authService;
}

export function useUser() {
    const { user, userData, isAdmin } = useAuth();
    return { user, userData, isAdmin };
}

// Convenience hook for registration
export function useRegister() {
    const { register, isLoading } = useAuth();
    return { register, isLoading };
}

// Convenience hook for login
export function useLogin() {
    const { login, isLoading } = useAuth();
    return { login, isLoading };
}