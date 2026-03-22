import {
    User as FirebaseUser,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    sendPasswordResetEmail,
    updateProfile,
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { User } from '../types/user';
import { BaseService } from './BaseService';
import { validateRegister, validateLogin } from '../validation/auth';

export interface RegisterData {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone: string;
    confirmPassword: string;
    acceptedTerms: boolean;
}

export interface LoginData {
    email: string;
    password: string;
}

export interface ProfileUpdateData {
    displayName?: string;
    photoURL?: string;
    firstName?: string;
    lastName?: string;
    phone?: string;
}

export class AuthService extends BaseService<User> {
    protected storageKey = 'user';

    async register(data: RegisterData): Promise<User> {
        // Validate registration data
        const validation = validateRegister(data);
        if (!validation.isValid) {
            throw new Error(JSON.stringify(validation.errors));
        }

        try {
            const userCredential = await createUserWithEmailAndPassword(
                auth,
                data.email,
                data.password
            );

            // Update profile
            await updateProfile(userCredential.user, {
                displayName: `${data.firstName} ${data.lastName}`,
            });

            const userData = this.createUserData(userCredential.user, data);
            await this.saveUserToFirestore(userCredential.user.uid, userData);
            await this.cache(userData);

            return userData;
        } catch (error: any) {
            this.handleError(error, 'Registration');
        }
    }

    async login(data: LoginData): Promise<User> {
        // Validate login data
        const validation = validateLogin(data);
        if (!validation.isValid) {
            throw new Error(JSON.stringify(validation.errors));
        }

        try {
            const userCredential = await signInWithEmailAndPassword(
                auth,
                data.email,
                data.password
            );

            const userData = await this.fetchUserData(userCredential.user);
            await this.cache(userData);

            return userData;
        } catch (error: any) {
            this.handleError(error, 'Login');
        }
    }

    async logout(): Promise<void> {
        try {
            await signOut(auth);
            await this.clearCache();
        } catch (error: any) {
            this.handleError(error, 'Logout');
        }
    }

    async resetPassword(email: string): Promise<void> {
        try {
            await sendPasswordResetEmail(auth, email);
        } catch (error: any) {
            this.handleError(error, 'Password Reset');
        }
    }

    async updateProfile(updates: ProfileUpdateData): Promise<User> {
        if (!auth.currentUser) {
            throw new Error('No authenticated user');
        }

        try {
            if (updates.displayName) {
                await updateProfile(auth.currentUser, {
                    displayName: updates.displayName,
                });
            }

            const userDocRef = doc(db, 'users', auth.currentUser.uid);
            const updateData: any = {
                ...updates,
                updatedAt: new Date().toISOString(),
            };

            await updateDoc(userDocRef, updateData);
            const updatedData = await this.fetchUserData(auth.currentUser);
            await this.cache(updatedData);

            return updatedData;
        } catch (error: any) {
            this.handleError(error, 'Profile Update');
        }
    }

    async checkAdminStatus(userId: string): Promise<boolean> {
        try {
            const userDocRef = doc(db, 'users', userId);
            const userDoc = await getDoc(userDocRef);

            if (userDoc.exists()) {
                const data = userDoc.data() as User;
                return data.role === 'admin';
            }

            return false;
        } catch (error: any) {
            this.handleError(error, 'Admin Check');
        }
    }

    private async saveUserToFirestore(uid: string, userData: User): Promise<void> {
        const userDocRef = doc(db, 'users', uid);
        await setDoc(userDocRef, userData);
    }

    private async fetchUserData(firebaseUser: FirebaseUser): Promise<User> {
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        const userDoc = await getDoc(userDocRef);

        if (userDoc.exists()) {
            const data = userDoc.data();
            return {
                id: firebaseUser.uid,
                uid: firebaseUser.uid,
                email: firebaseUser.email || '',
                firstName: data.firstName || '',
                lastName: data.lastName || '',
                displayName: data.displayName || `${data.firstName} ${data.lastName}`,
                phone: data.phone || '',
                role: data.role || 'customer',
                isActive: data.isActive !== false,
                createdAt: data.createdAt?.toDate?.() || new Date(),
                updatedAt: data.updatedAt?.toDate?.() || new Date(),
            };
        }

        const defaultData = this.createDefaultUserData(firebaseUser);
        await this.saveUserToFirestore(firebaseUser.uid, defaultData);
        return defaultData;
    }

    private createUserData(firebaseUser: FirebaseUser, data: RegisterData): User {
        return {
            id: firebaseUser.uid,
            uid: firebaseUser.uid,
            email: data.email,
            firstName: data.firstName,
            lastName: data.lastName,
            displayName: `${data.firstName} ${data.lastName}`,
            phone: data.phone,
            role: 'customer',
            isActive: true,
            createdAt: new Date(),
            updatedAt: new Date(),
        };
    }

    private createDefaultUserData(firebaseUser: FirebaseUser): User {
        const displayName = firebaseUser.displayName || 'User';
        const nameParts = displayName.split(' ');

        return {
            id: firebaseUser.uid,
            uid: firebaseUser.uid,
            email: firebaseUser.email || '',
            firstName: nameParts[0] || '',
            lastName: nameParts.slice(1).join(' ') || '',
            displayName: displayName,
            phone: firebaseUser.phoneNumber || '',
            role: 'customer',
            isActive: true,
            createdAt: new Date(),
            updatedAt: new Date(),
        };
    }
}