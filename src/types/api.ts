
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
    platform?: string;
    items: ApiOrderItem[];
    subtotal: number;
    tax: number;
    total: number;
    notes?: string;
    createdAt: string;
    updatedAt: string;
}

