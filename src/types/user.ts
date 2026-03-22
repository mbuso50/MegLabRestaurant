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
    // Additional user metadata
    idNumber?: string;
    dateOfBirth?: string;
    preferences?: UserPreferences;
}

export interface UserPreferences {
    notifications: {
        email: boolean;
        push: boolean;
        sms: boolean;
    };
    theme: 'light' | 'dark' | 'auto';
    language: string;
    dietaryRestrictions?: string[];
}