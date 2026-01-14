import { Timestamps, Address } from './common';

export interface User extends Timestamps {
    id: string;
    uid: string;
    email: string;
    firstName: string;
    lastName: string;
    displayName: string;
    phone: string;
    role: 'admin' | 'staff' | 'customer';
    photoURL?: string;
    isActive: boolean;
    preferredCurrency?: 'ZAR';
    addresses?: Address[];
    favorites?: string[];
}

export interface AuthUserData {
    uid: string;
    email: string | null;
    firstName: string | null;
    lastName: string | null;
    displayName: string | null;
    phone: string | null;
    phoneNumber: string | null;
    photoURL: string | null;
    role: 'admin' | 'user';
    addresses?: Address[];
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}