import {
    User,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    sendPasswordResetEmail,
    updateProfile,
    UserCredential
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { AuthUserData } from '../types';
import { StorageService } from './StorageService';

export interface RegisterData {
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
    role?: 'admin' | 'user';
}

export interface ProfileUpdateData {
    displayName?: string;
    photoURL?: string;
    firstName?: string;
    lastName?: string;
    phone?: string;
    address?: {
        street?: string;
        city?: string;
        postalCode?: string;
        label?: string;
        isDefault?: boolean;
    };
}

export class AuthService {
    private storage: StorageService;
    private readonly USER_STORAGE_KEY = 'user';

    constructor() {
        this.storage = StorageService.getInstance();
    }

    async register(data: RegisterData): Promise<AuthUserData> {
        console.log('AuthService.register: Starting registration for', data.email);

        try {
            const userCredential = await createUserWithEmailAndPassword(
                auth,
                data.email,
                data.password
            );

            console.log('AuthService.register: Firebase user created', userCredential.user.uid);

            // Update Firebase profile
            await updateProfile(userCredential.user, {
                displayName: data.displayName,
            });

            console.log('AuthService.register: Firebase profile updated');

            // Create user document
            const userData = this.createUserDocumentData(userCredential.user, data);
            console.log('AuthService.register: User data created', userData);

            await this.saveUserToFirestore(userCredential.user.uid, userData);
            console.log('AuthService.register: User saved to Firestore');

            // Cache user data
            await this.storage.set(this.USER_STORAGE_KEY, userData);
            console.log('AuthService.register: User cached locally');

            return userData;
        } catch (error: any) {
            console.error('AuthService.register: Error details:', {
                code: error.code,
                message: error.message,
                name: error.name
            });
            throw error;
        }
    }

    async login(email: string, password: string): Promise<AuthUserData> {
        console.log('AuthService.login: Attempting login for', email);
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const userData = await this.fetchUserData(userCredential.user);

        await this.storage.set(this.USER_STORAGE_KEY, userData);
        console.log('AuthService.login: Login successful', userData);
        return userData;
    }

    async logout(): Promise<void> {
        await signOut(auth);
        await this.storage.remove(this.USER_STORAGE_KEY);
        console.log('AuthService.logout: User logged out');
    }

    async resetPassword(email: string): Promise<void> {
        await sendPasswordResetEmail(auth, email);
        console.log('AuthService.resetPassword: Reset email sent to', email);
    }

    async updateUserProfile(updates: ProfileUpdateData): Promise<AuthUserData> {
        if (!auth.currentUser) {
            throw new Error('No authenticated user');
        }

        // Update Firebase Auth
        const firebaseUpdates: any = {};
        if (updates.displayName) firebaseUpdates.displayName = updates.displayName;
        if (updates.photoURL) firebaseUpdates.photoURL = updates.photoURL;

        if (Object.keys(firebaseUpdates).length > 0) {
            await updateProfile(auth.currentUser, firebaseUpdates);
        }

        // Update Firestore
        const userDocRef = doc(db, 'users', auth.currentUser.uid);
        const firestoreUpdates = {
            ...updates,
            updatedAt: new Date().toISOString()
        };

        await updateDoc(userDocRef, firestoreUpdates);

        // Fetch updated data
        const updatedData = await this.fetchUserData(auth.currentUser);
        await this.storage.set(this.USER_STORAGE_KEY, updatedData);

        console.log('AuthService.updateUserProfile: Profile updated', updates);
        return updatedData;
    }

    async checkAdminStatus(userId: string): Promise<boolean> {
        const userDocRef = doc(db, 'users', userId);
        const userDoc = await getDoc(userDocRef);

        if (userDoc.exists()) {
            const data = userDoc.data() as AuthUserData;
            return data.role === 'admin';
        }

        return false;
    }

    // Make this public so AuthContext can use it
    async fetchUserData(firebaseUser: User): Promise<AuthUserData> {
        console.log('AuthService.fetchUserData: Fetching data for', firebaseUser.uid);
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        const userDoc = await getDoc(userDocRef);

        if (userDoc.exists()) {
            console.log('AuthService.fetchUserData: Found existing user data');
            return userDoc.data() as AuthUserData;
        }

        // Create default user data if not exists
        console.log('AuthService.fetchUserData: Creating new user document');
        const defaultData = this.createDefaultUserData(firebaseUser);
        await this.saveUserToFirestore(firebaseUser.uid, defaultData);
        return defaultData;
    }

    private createUserDocumentData(firebaseUser: User, data: RegisterData): AuthUserData {
        return {
            uid: firebaseUser.uid,
            email: data.email,
            displayName: data.displayName,
            firstName: data.firstName,
            lastName: data.lastName,
            phone: data.phone,
            phoneNumber: data.phone,
            photoURL: null,
            role: data.role || 'user',
            addresses: data.address ? [{
                street: data.address.street,
                city: data.address.city,
                postalCode: data.address.postalCode,
                suburb: '',
                province: '',
                country: 'South Africa',
                label: 'Home',
                isDefault: true
            }] : [],
            isActive: true,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
    }

    private async saveUserToFirestore(uid: string, userData: AuthUserData): Promise<void> {
        const userDocRef = doc(db, 'users', uid);
        await setDoc(userDocRef, userData);
        console.log('AuthService.saveUserToFirestore: Saved user to Firestore', uid);
    }

    private createDefaultUserData(firebaseUser: User): AuthUserData {
        const displayName = firebaseUser.displayName || 'User';
        const nameParts = displayName.split(' ');

        return {
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: displayName,
            firstName: nameParts[0] || '',
            lastName: nameParts.slice(1).join(' ') || '',
            phone: firebaseUser.phoneNumber || '',
            phoneNumber: firebaseUser.phoneNumber,
            photoURL: firebaseUser.photoURL,
            role: 'user',
            addresses: [],
            isActive: true,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
    }
}

