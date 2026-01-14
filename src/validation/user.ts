import { Address } from '../types/common';
import { provinces, Province } from './auth';

export interface ValidationResult {
    isValid: boolean;
    errors?: Record<string, string>;
}

export const validateAddress = (data: Partial<Address>): ValidationResult => {
    const errors: Record<string, string> = {};

    if (!data.street?.trim()) {
        errors.street = 'Street address is required';
    } else if (data.street.length < 5) {
        errors.street = 'Please enter a valid street address';
    }

    if (!data.city?.trim()) {
        errors.city = 'City is required';
    } else if (data.city.length < 2) {
        errors.city = 'Please enter a valid city name';
    }

    if (data.suburb && data.suburb.length < 2) {
        errors.suburb = 'Suburb name must be at least 2 characters';
    }

    if (!data.province?.trim()) {
        errors.province = 'Please select a valid South African province';
    } else if (!provinces.includes(data.province as Province)) {
        errors.province = 'Please select a valid South African province';
    }

    if (!data.postalCode?.trim()) {
        errors.postalCode = 'Postal code is required';
    } else if (!/^\d{4}$/.test(data.postalCode)) {
        errors.postalCode = 'South African postal code must be 4 digits';
    }

    if (!data.country?.trim()) {
        errors.country = 'Country is required';
    }

    return {
        isValid: Object.keys(errors).length === 0,
        errors: Object.keys(errors).length > 0 ? errors : undefined
    };
};

export const getLast4Digits = (cardNumber: string): string => {
    if (!cardNumber || cardNumber.length < 4) return '';
    return cardNumber.slice(-4);
};

export const validateCardDetails = (data: {
    cardNumber: string;
    cardHolderName: string;
    expiryMonth: string;
    expiryYear: string;
    cvv: string;
}): ValidationResult => {
    const errors: Record<string, string> = {};

    if (!data.cardNumber?.trim()) {
        errors.cardNumber = 'Card number is required';
    } else if (!/^\d{16}$/.test(data.cardNumber.replace(/\s/g, ''))) {
        errors.cardNumber = 'Card number must be 16 digits';
    }

    if (!data.cardHolderName?.trim()) {
        errors.cardHolderName = 'Card holder name is required';
    } else if (data.cardHolderName.length < 2) {
        errors.cardHolderName = 'Please enter the full name on card';
    }

    if (!data.expiryMonth?.trim()) {
        errors.expiryMonth = 'Expiry month is required';
    } else if (!/^(0[1-9]|1[0-2])$/.test(data.expiryMonth)) {
        errors.expiryMonth = 'Invalid month (01-12)';
    }

    if (!data.expiryYear?.trim()) {
        errors.expiryYear = 'Expiry year is required';
    } else if (!/^\d{4}$/.test(data.expiryYear)) {
        errors.expiryYear = 'Invalid year';
    } else if (parseInt(data.expiryYear) < new Date().getFullYear()) {
        errors.expiryYear = 'Card has expired';
    }

    if (!data.cvv?.trim()) {
        errors.cvv = 'CVV is required';
    } else if (!/^\d{3,4}$/.test(data.cvv)) {
        errors.cvv = 'CVV must be 3 or 4 digits';
    }

    return {
        isValid: Object.keys(errors).length === 0,
        errors: Object.keys(errors).length > 0 ? errors : undefined
    };
};