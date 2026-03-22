// src/validation/order.ts
import { StringValidators, NumberValidators, ArrayValidators, Validator, ValidationResult } from './core';

export interface OrderItemData {
    menuItemId: string;
    quantity: number;
    specialInstructions?: string;
}

export interface OrderData {
    items: OrderItemData[];
    type: 'delivery' | 'pickup' | 'dine-in';
    tableNumber?: number;
    deliveryAddress?: string;
    specialInstructions?: string;
    paymentMethod: string;
}

const orderItemRules = {
    menuItemId: (value: string) => StringValidators.required(value, 'Menu item'),
    quantity: (value: number) => {
        const error = NumberValidators.required(value, 'Quantity');
        if (error) return error;
        if (value <= 0) return 'Quantity must be at least 1';
        if (value > 20) return 'Quantity cannot exceed 20';
        return null;
    },
    specialInstructions: () => null,
};

const orderRules = {
    items: (value: OrderItemData[]) => ArrayValidators.minLength(value, 1, 'Items'),
    type: (value: string) => {
        const validTypes = ['delivery', 'pickup', 'dine-in'];
        if (!validTypes.includes(value)) return 'Invalid order type';
        return null;
    },
    tableNumber: (value: number, data?: OrderData) => {
        if (data && data.type === 'dine-in' && (value == null || value <= 0)) {
            return 'Table number is required for dine-in orders';
        }
        return null;
    },
    deliveryAddress: (value: string, data?: OrderData) => {
        if (data && data.type === 'delivery' && !value?.trim()) {
            return 'Delivery address is required';
        }
        return null;
    },
    specialInstructions: () => null,
    paymentMethod: (value: string) => StringValidators.required(value, 'Payment method'),
};

export const validateOrderItem = (data: OrderItemData): ValidationResult<OrderItemData> => {
    return new Validator<OrderItemData>(orderItemRules).validate(data);
};

export const validateOrder = (data: OrderData): ValidationResult<OrderData> => {
    return new Validator<OrderData>(orderRules).validate(data);
};