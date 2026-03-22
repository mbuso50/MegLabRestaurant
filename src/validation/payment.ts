// src/validation/payment.ts
import { StringValidators, Validator, ValidationResult } from './core';

export interface CardData {
    cardNumber: string;
    cardHolderName: string;
    expiryMonth: string;
    expiryYear: string;
    cvv: string;
}

export interface PaymentData {
    amount: number;
    currency: string;
    method: string;
}

const cardRules = {
    cardNumber: (value: string) => {
        const cleaned = value?.replace(/\s/g, '') || '';
        if (!cleaned) return 'Card number is required';
        if (!/^\d{16}$/.test(cleaned)) return 'Card number must be 16 digits';
        return null;
    },
    cardHolderName: (value: string) => StringValidators.minLength(value, 2, 'Card holder name'),
    expiryMonth: (value: string) => {
        if (!value?.trim()) return 'Expiry month is required';
        if (!/^(0[1-9]|1[0-2])$/.test(value)) return 'Invalid month (01-12)';
        return null;
    },
    expiryYear: (value: string) => {
        if (!value?.trim()) return 'Expiry year is required';
        if (!/^\d{4}$/.test(value)) return 'Invalid year';
        const year = parseInt(value);
        if (year < new Date().getFullYear()) return 'Card has expired';
        return null;
    },
    cvv: (value: string) => {
        if (!value?.trim()) return 'CVV is required';
        if (!/^\d{3,4}$/.test(value)) return 'CVV must be 3 or 4 digits';
        return null;
    },
};

const paymentRules = {
    amount: (value: number) => {
        if (value == null || isNaN(value)) return 'Amount is required';
        if (value <= 0) return 'Amount must be greater than 0';
        return null;
    },
    currency: (value: string) => !value ? 'Currency is required' : null,
    method: (value: string) => !value ? 'Payment method is required' : null,
};

export const validateCard = (data: CardData): ValidationResult<CardData> => {
    return new Validator<CardData>(cardRules).validate(data);
};

export const validatePayment = (data: PaymentData): ValidationResult<PaymentData> => {
    return new Validator<PaymentData>(paymentRules).validate(data);
};

export const getLast4Digits = (cardNumber: string): string => {
    return cardNumber?.slice(-4) || '';
};