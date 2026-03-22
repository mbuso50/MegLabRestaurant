// src/validation/auth.ts
import { StringValidators, CommonValidators, Validator, ValidationResult } from './core';

export interface LoginData {
    email: string;
    password: string;
}

export interface RegisterData {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    password: string;
    confirmPassword: string;
    acceptedTerms: boolean;
}

export interface ForgotPasswordData {
    email: string;
}

const loginRules = {
    email: (value: string) => CommonValidators.email(value),
    password: (value: string) => StringValidators.required(value, 'Password'),
};

const registerRules = {
    firstName: (value: string) => StringValidators.required(value, 'First name'),
    lastName: (value: string) => StringValidators.required(value, 'Last name'),
    email: (value: string) => CommonValidators.email(value),
    phone: (value: string) => CommonValidators.phone(value),
    password: (value: string) => {
        if (!value?.trim()) return 'Password is required';
        if (value.length < 6) return 'Password must be at least 6 characters';
        if (!/[A-Z]/.test(value)) return 'Password must contain at least one uppercase letter';
        if (!/[a-z]/.test(value)) return 'Password must contain at least one lowercase letter';
        if (!/[0-9]/.test(value)) return 'Password must contain at least one number';
        return null;
    },
    confirmPassword: (value: string, data?: RegisterData) => {
        if (!value?.trim()) return 'Please confirm your password';
        if (data && value !== data.password) return 'Passwords do not match';
        return null;
    },
    acceptedTerms: (value: boolean) => !value ? 'You must accept the terms and conditions' : null,
};

const forgotPasswordRules = {
    email: (value: string) => CommonValidators.email(value),
};

export const validateLogin = (data: LoginData): ValidationResult<LoginData> => {
    return new Validator<LoginData>(loginRules).validate(data);
};

export const validateRegister = (data: RegisterData): ValidationResult<RegisterData> => {
    return new Validator<RegisterData>(registerRules).validate(data);
};

export const validateForgotPassword = (data: ForgotPasswordData): ValidationResult<ForgotPasswordData> => {
    return new Validator<ForgotPasswordData>(forgotPasswordRules).validate(data);
};

export const validatePasswordStrength = (password: string) => {
    const errors: string[] = [];
    let score = 0;

    if (password.length >= 6) score++; else errors.push('At least 6 characters');
    if (/[A-Z]/.test(password)) score++; else errors.push('One uppercase letter');
    if (/[a-z]/.test(password)) score++; else errors.push('One lowercase letter');
    if (/[0-9]/.test(password)) score++; else errors.push('One number');

    return { isValid: score >= 4, errors, score };
};