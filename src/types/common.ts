// src/types/common.ts
export type Currency = 'ZAR';
export type PaymentMethod = 'cash' | 'card' | 'eft' | 'mobile_payment';
export type PaymentStatus = 'pending' | 'completed' | 'failed' | 'refunded';
export type UserRole = 'admin' | 'staff' | 'customer';

export interface Address {
    id?: string;
    street: string;
    city: string;
    postalCode: string;
    province: string;
    suburb: string;
    country: string;
    isDefault?: boolean;
    label?: string;
    coordinates?: Coordinates;
}

export interface Coordinates {
    latitude: number;
    longitude: number;
}

export interface Timestamps {
    createdAt: Date | string;
    updatedAt: Date | string;
    deletedAt?: Date | string | null;
}

export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    message?: string;
    error?: string;
    statusCode: number;
}

export interface PaginatedResponse<T> {
    items: T[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNext: boolean;
    hasPrevious: boolean;
}

export interface ApiError {
    message: string;
    code: string;
    statusCode: number;
    errors?: Record<string, string[]>;
}

export interface BaseDocument {
    id: string;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    deletedAt?: Date | string | null;
}

export type WithDates<T extends BaseDocument> = Omit<T, 'createdAt' | 'updatedAt' | 'deletedAt'> & {
    createdAt: Date;
    updatedAt: Date;
    deletedAt?: Date | null;
};

// Enums
export const OrderStatusEnum = {
    PENDING: 'pending',
    CONFIRMED: 'confirmed',
    PREPARING: 'preparing',
    READY: 'ready',
    DELIVERING: 'delivering',
    DELIVERED: 'delivered',
    CANCELLED: 'cancelled'
} as const;

export const OrderTypeEnum = {
    DINE_IN: 'dine-in',
    DELIVERY: 'delivery',
    PICKUP: 'pickup',
} as const;

export type OrderStatus = typeof OrderStatusEnum[keyof typeof OrderStatusEnum];
export type OrderType = typeof OrderTypeEnum[keyof typeof OrderTypeEnum];

// Categories
export interface Category {
    id: string;
    name: string;
    description?: string;
    icon: string;
    image?: string;
    isActive: boolean;
    sortOrder: number;
}