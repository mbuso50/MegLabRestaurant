// src/validation/menu.ts
import { StringValidators, NumberValidators, ArrayValidators, Validator, ValidationResult } from './core';

export interface MenuItemData {
    name: string;
    description: string;
    price: number;
    category: string;
    ingredients: string[];
    isAvailable: boolean;
    preparationTime: number;
    imageUrl?: string;
}

export interface CategoryData {
    name: string;
    description: string;
    order: number;
}

const menuItemRules = {
    name: (value: string) => StringValidators.minLength(value, 2, 'Name'),
    description: (value: string) => StringValidators.minLength(value, 10, 'Description'),
    price: (value: number) => {
        const error = NumberValidators.required(value, 'Price');
        if (error) return error;
        if (value <= 0) return 'Price must be greater than 0';
        return null;
    },
    category: (value: string) => StringValidators.required(value, 'Category'),
    ingredients: (value: string[]) => ArrayValidators.required(value, 'Ingredients'),
    isAvailable: () => null,
    preparationTime: (value: number) => {
        const error = NumberValidators.required(value, 'Preparation time');
        if (error) return error;
        if (value <= 0) return 'Preparation time must be greater than 0';
        return null;
    },
    imageUrl: () => null,
};

const categoryRules = {
    name: (value: string) => StringValidators.minLength(value, 2, 'Name'),
    description: (value: string) => StringValidators.minLength(value, 5, 'Description'),
    order: (value: number) => NumberValidators.required(value, 'Order'),
};

export const validateMenuItem = (data: MenuItemData): ValidationResult<MenuItemData> => {
    return new Validator<MenuItemData>(menuItemRules).validate(data);
};

export const validateCategory = (data: CategoryData): ValidationResult<CategoryData> => {
    return new Validator<CategoryData>(categoryRules).validate(data);
};