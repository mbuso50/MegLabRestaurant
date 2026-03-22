import { OrderStatus, OrderType } from './common';
export interface ApiMenuItem {
    id: string;
    name: string;
    description: string;
    price: number;
    image: string;
    available: boolean;
    category: string;
    featured: boolean;
    taxRate: number;
    tags: string[];
    createdAt: string;
    updatedAt: string;
}
export interface ApiOrderItem {
    id: string;
    menuItemId: string;
    name: string;
    quantity: number;
    price: number;
    total: number;
    specialInstructions?: string;
}

// API Order
export interface ApiOrder {
    id: string;
    orderNumber: string;
    status: OrderStatus;
    type: OrderType;
    tableNumber?: string;
    customerName: string;
    customerPhone?: string;
    customerEmail?: string;
    deliveryAddress?: string;
    items: ApiOrderItem[];
    subtotal: number;
    tax: number;
    total: number;
    notes?: string;
    createdAt: string;
    updatedAt: string;
}

// API Request/Response Types
export interface ApiRequest<T = any> {
    data?: T;
    params?: Record<string, any>;
    headers?: Record<string, string>;
}

export interface ApiSuccess<T = any> {
    success: true;
    data: T;
    message?: string;
    timestamp: string;
}

export interface ApiFailure {
    success: false;
    error: string;
    code: string;
    timestamp: string;
}