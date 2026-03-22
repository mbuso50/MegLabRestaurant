// src/validation/user.ts
import { StringValidators, CommonValidators, Validator, ValidationResult } from './core';

export interface UserProfileData {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    idNumber?: string;
}

export interface UserPreferencesData {
    notificationsEnabled: boolean;
    marketingEmails: boolean;
    language: string;
    theme: string;
}

const profileRules = {
    firstName: (value: string) => StringValidators.minLength(value, 2, 'First name'),
    lastName: (value: string) => StringValidators.minLength(value, 2, 'Last name'),
    email: (value: string) => CommonValidators.email(value),
    phone: (value: string) => CommonValidators.phone(value),
    idNumber: (value: string) => CommonValidators.idNumber(value),
};

const preferencesRules = {
    notificationsEnabled: () => null,
    marketingEmails: () => null,
    language: (value: string) => !value ? 'Language is required' : null,
    theme: (value: string) => !value ? 'Theme is required' : null,
};

export const validateUserProfile = (data: UserProfileData): ValidationResult<UserProfileData> => {
    return new Validator<UserProfileData>(profileRules).validate(data);
};

export const validateUserPreferences = (data: UserPreferencesData): ValidationResult<UserPreferencesData> => {
    return new Validator<UserPreferencesData>(preferencesRules).validate(data);
};