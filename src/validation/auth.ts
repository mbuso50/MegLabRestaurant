export interface ValidationResult {
    isValid: boolean;
    errors?: Record<string, string>;
}

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const phoneRegex = /^(\+27|0)[1-9][0-9]{8}$/;

export const provinces = [
    'Gauteng',
    'Western Cape',
    'KwaZulu-Natal',
    'Eastern Cape',
    'Limpopo',
    'Mpumalanga',
    'North West',
    'Free State',
    'Northern Cape'
] as const;

export type Province = typeof provinces[number];

export const validateEmail = (email: string): string | null => {
    if (!email?.trim()) return 'Email is required';
    if (!emailRegex.test(email)) return 'Please enter a valid email address';
    return null;
};

export const validatePassword = (password: string): string | null => {
    if (!password?.trim()) return 'Password is required';
    if (password.length < 6) return 'Password must be at least 6 characters';
    if (!/[A-Z]/.test(password)) return 'Password must contain at least one uppercase letter';
    if (!/[a-z]/.test(password)) return 'Password must contain at least one lowercase letter';
    if (!/[0-9]/.test(password)) return 'Password must contain at least one number';
    return null;
};

export const validatePhone = (phone: string): string | null => {
    const cleaned = phone?.replace(/\s+/g, '') || '';
    if (!phone?.trim()) return 'Phone number is required';
    if (!phoneRegex.test(cleaned)) return 'Please enter a valid South African phone number (e.g., 0111234567 or +27111234567)';
    return null;
};

export const validateRequired = (value: string, fieldName: string): string | null => {
    if (!value?.trim()) return `${fieldName} is required`;
    return null;
};

export const validateName = (name: string, fieldName: string): string | null => {
    if (!name?.trim()) return `${fieldName} is required`;
    if (name.length < 2) return `${fieldName} must be at least 2 characters`;
    if (!/^[a-zA-Z\s\-']+$/.test(name)) return `${fieldName} can only contain letters, spaces, hyphens, and apostrophes`;
    return null;
};

export const validatePostalCode = (postalCode: string): string | null => {
    if (!postalCode?.trim()) return 'Postal code is required';
    if (!/^\d{4}$/.test(postalCode)) return 'South African postal code must be 4 digits';
    return null;
};

export const validateConfirmPassword = (password: string, confirmPassword: string): string | null => {
    if (!confirmPassword?.trim()) return 'Please confirm your password';
    if (password !== confirmPassword) return 'Passwords do not match';
    return null;
};

export const validateTerms = (accepted: boolean): string | null => {
    if (!accepted) return 'You must accept the terms and conditions';
    return null;
};

export const validateProvince = (province: string): string | null => {
    if (!province?.trim()) return 'Please select a valid South African province';
    if (!provinces.includes(province as Province)) return 'Please select a valid South African province';
    return null;
};

export const validateLogin = (data: { email: string; password: string }): ValidationResult => {
    const errors: Record<string, string> = {};

    const emailError = validateEmail(data.email);
    if (emailError) errors.email = emailError;

    const passwordError = validatePassword(data.password);
    if (passwordError) errors.password = passwordError;

    return {
        isValid: Object.keys(errors).length === 0,
        errors: Object.keys(errors).length > 0 ? errors : undefined
    };
};

export type RegisterFormData = {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    idNumber?: string;
    address: string;
    suburb: string;
    city: string;
    province: Province;
    postalCode: string;
    password: string;
    confirmPassword: string;
    acceptedTerms: boolean;
};

export const validateRegister = (data: Partial<RegisterFormData>): ValidationResult => {
    const errors: Record<string, string> = {};

    const firstNameError = validateName(data.firstName || '', 'First name');
    if (firstNameError) errors.firstName = firstNameError;

    const lastNameError = validateName(data.lastName || '', 'Last name');
    if (lastNameError) errors.lastName = lastNameError;

    const emailError = validateEmail(data.email || '');
    if (emailError) errors.email = emailError;

    const phoneError = validatePhone(data.phone || '');
    if (phoneError) errors.phone = phoneError;

    const addressError = validateRequired(data.address || '', 'Street address');
    if (addressError) errors.address = addressError;

    const suburbError = validateRequired(data.suburb || '', 'Suburb');
    if (suburbError) errors.suburb = suburbError;

    const cityError = validateRequired(data.city || '', 'City');
    if (cityError) errors.city = cityError;

    const provinceError = validateProvince(data.province || '');
    if (provinceError) errors.province = provinceError;

    const postalCodeError = validatePostalCode(data.postalCode || '');
    if (postalCodeError) errors.postalCode = postalCodeError;

    const passwordError = validatePassword(data.password || '');
    if (passwordError) errors.password = passwordError;

    const confirmPasswordError = validateConfirmPassword(data.password || '', data.confirmPassword || '');
    if (confirmPasswordError) errors.confirmPassword = confirmPasswordError;

    const termsError = validateTerms(data.acceptedTerms || false);
    if (termsError) errors.acceptedTerms = termsError;

    if (data.idNumber && !/^\d{13}$/.test(data.idNumber)) {
        errors.idNumber = 'South African ID number must be 13 digits';
    }

    return {
        isValid: Object.keys(errors).length === 0,
        errors: Object.keys(errors).length > 0 ? errors : undefined
    };
};

export const validateForgotPassword = (data: { email: string }): ValidationResult => {
    const errors: Record<string, string> = {};

    const emailError = validateEmail(data.email);
    if (emailError) errors.email = emailError;

    return {
        isValid: Object.keys(errors).length === 0,
        errors: Object.keys(errors).length > 0 ? errors : undefined
    };
};

export const isValidEmail = (email: string): boolean => emailRegex.test(email);
export const isValidPhone = (phone: string): boolean => phoneRegex.test(phone.replace(/\s+/g, ''));

export const formatPhoneNumber = (phone: string): string => {
    const cleaned = phone?.replace(/\D/g, '') || '';

    if (cleaned.startsWith('0')) {
        const areaCode = cleaned.substring(1, 3);
        const firstPart = cleaned.substring(3, 6);
        const secondPart = cleaned.substring(6, 10);
        return `+27 ${areaCode} ${firstPart} ${secondPart}`.trim();
    }

    if (cleaned.startsWith('27')) {
        const areaCode = cleaned.substring(2, 4);
        const firstPart = cleaned.substring(4, 7);
        const secondPart = cleaned.substring(7, 11);
        return `+27 ${areaCode} ${firstPart} ${secondPart}`.trim();
    }

    return phone;
};

export const validatePasswordStrength = (password: string): {
    isValid: boolean;
    errors: string[];
    score: number;
} => {
    const errors: string[] = [];
    let score = 0;

    if (password.length >= 6) score++; else errors.push('Password must be at least 6 characters');
    if (/[A-Z]/.test(password)) score++; else errors.push('Password must contain at least one uppercase letter');
    if (/[a-z]/.test(password)) score++; else errors.push('Password must contain at least one lowercase letter');
    if (/[0-9]/.test(password)) score++; else errors.push('Password must contain at least one number');

    return { isValid: score >= 4, errors, score };
};