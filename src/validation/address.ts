// src/validation/address.ts
import { StringValidators, Validator, ValidationResult } from './core';

export interface AddressData {
    street: string;
    suburb?: string;
    city: string;
    province: string;
    postalCode: string;
    country: string;
}

const SA_PROVINCES = [
    'Gauteng', 'Western Cape', 'KwaZulu-Natal', 'Eastern Cape',
    'Limpopo', 'Mpumalanga', 'North West', 'Free State', 'Northern Cape'
];

const addressRules = {
    street: (value: string) => StringValidators.minLength(value, 5, 'Street address'),
    city: (value: string) => StringValidators.minLength(value, 2, 'City'),
    suburb: (value: string) => value && value.length < 2 ? 'Suburb must be at least 2 characters' : null,
    province: (value: string) => {
        if (!value?.trim()) return 'Province is required';
        if (!SA_PROVINCES.includes(value)) return 'Please select a valid South African province';
        return null;
    },
    postalCode: (value: string) => {
        if (!value?.trim()) return 'Postal code is required';
        if (!/^\d{4}$/.test(value)) return 'South African postal code must be 4 digits';
        return null;
    },
    country: (value: string) => StringValidators.required(value, 'Country'),
};

export const validateAddress = (data: AddressData): ValidationResult<AddressData> => {
    return new Validator<AddressData>(addressRules).validate(data);
};

export const PROVINCES = SA_PROVINCES;
export type Province = typeof SA_PROVINCES[number];