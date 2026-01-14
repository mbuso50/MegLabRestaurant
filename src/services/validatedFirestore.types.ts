import { Address, OrderStatus, OrderType, PaymentMethod } from '../types/common';

// Match the OrderItem from order.ts
export interface OrderItem {
    id: string;
    menuItemId: string;
    name: string;
    quantity: number;
    price: number;
    total: number;
    customizations?: {
        sides: string[];
        drinks: string[];
        extras: string[];
        removedIngredients: string[];
        notes?: string;
    };
    specialInstructions?: string;
}

export interface CreateOrderData {
    userId: string;
    userName: string;
    userEmail: string;
    userPhone?: string;
    items: OrderItem[];
    type: OrderType; // Change from orderType to type
    address?: Address;
    paymentMethod: PaymentMethod;
    notes?: string;
    specialInstructions?: string;
}

export interface OrderData {
    id: string;
    orderNumber: string;
    userId: string;
    userName: string;
    userEmail: string;
    userPhone: string;
    items: OrderItem[];
    subtotal: number;
    tax: number;
    deliveryFee: number;
    discount: number;
    finalAmount: number;
    currency: 'ZAR';
    status: OrderStatus;
    statusHistory: Array<{ status: OrderStatus; timestamp: Date }>;
    type: OrderType; // Change from orderType to type
    address?: Address;
    deliveryInstructions?: string;
    paymentMethod: PaymentMethod;
    paymentStatus: 'pending' | 'completed' | 'failed';
    paymentId?: string;
    notes?: string;
    specialInstructions?: string;
    estimatedDelivery: Date;
    actualDelivery?: Date;
    createdAt: string;
    updatedAt: string;
}

export interface MenuItemData {
    id: string;
    name: string;
    description: string;
    price: number;
    category: string;
    subcategory?: string;
    image: string;
    available: boolean;
    featured: boolean;
    tags: string[];
    preparationTime: number;
    popularity: number;
    calories?: number;
    ingredients: string[];
    allergens?: string[];
    isVegetarian?: boolean;
    isVegan?: boolean;
    isSpicy?: boolean;
    dietaryInfo?: string;
    servingSize?: string;
    createdAt: string;
    updatedAt: string;
}

export interface UserData {
    id: string;
    uid: string;
    email: string;
    firstName: string;
    lastName: string;
    displayName: string;
    phone: string;
    role: 'admin' | 'staff' | 'customer';
    photoURL?: string;
    isActive: boolean;
    preferredCurrency?: 'ZAR';
    addresses?: Address[];
    favorites?: string[];
    createdAt: string;
    updatedAt: string;
}