// src/types/firestore.ts
import { Timestamp } from 'firebase/firestore';
import { BaseDocument, PaymentMethod, PaymentStatus, OrderStatus, OrderType } from './common';
import { User } from './user';
import { MenuItem } from './menu';
import { Order } from './order';

// Base Firestore Document
export interface FirestoreDocument extends BaseDocument {
    _firestoreId?: string;
    _firestorePath?: string;
}

// Firestore Collections
export const COLLECTIONS = {
    USERS: 'users',
    MENU_ITEMS: 'menuItems',
    ORDERS: 'orders',
    RESTAURANT_SETTINGS: 'restaurantSettings',
    CATEGORIES: 'categories',
    COUPONS: 'coupons',
    ANALYTICS: 'analytics',
    NOTIFICATIONS: 'notifications',
} as const;

export type CollectionName = typeof COLLECTIONS[keyof typeof COLLECTIONS];

// Firestore User
export interface FirestoreUser extends FirestoreDocument {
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
    addresses?: any[];
    favorites?: string[];
    idNumber?: string;
    dateOfBirth?: string;
}

// Firestore Menu Item
export interface FirestoreMenuItem extends FirestoreDocument {
    name: string;
    description: string;
    price: number;
    category: string;
    image: string;
    imageUrl: string;
    available: boolean;
    featured: boolean;
    tags: string[];
    preparationTime: number;
    calories?: number;
    ingredients: string[];
    allergens?: string[];
    dietaryInfo?: {
        isVegetarian?: boolean;
        isVegan?: boolean;
        isGlutenFree?: boolean;
        isSpicy?: boolean;
    };
    customizable?: boolean;
    popularity: number;
    rating?: number;
    ratingCount?: number;
    orderCount?: number;
}

// Firestore Order Item
export interface FirestoreOrderItem {
    id: string;
    menuItemId: string;
    name: string;
    quantity: number;
    price: number;
    total: number;
    customizations?: {
        size?: string;
        toppings?: string[];
        addons?: string[];
        specialInstructions?: string;
    };
}

// Firestore Order
export interface FirestoreOrder extends FirestoreDocument {
    orderNumber: string;
    userId: string;
    userName: string;
    userEmail: string;
    userPhone: string;
    items: FirestoreOrderItem[];
    subtotal: number;
    tax: number;
    deliveryFee: number;
    discount: number;
    total: number;
    currency: 'ZAR';
    status: OrderStatus;
    type: OrderType;
    tableNumber?: string;
    address?: any;
    deliveryInstructions?: string;
    paymentMethod: PaymentMethod;
    paymentStatus: PaymentStatus;
    paymentId?: string;
    specialInstructions?: string;
    estimatedDelivery?: Timestamp;
    actualDelivery?: Timestamp;
    preparationTime?: number;
    driverId?: string;
    driverName?: string;
}

// Firestore Restaurant Settings
export interface FirestoreRestaurantSettings extends FirestoreDocument {
    name: string;
    address: string;
    phone: string;
    email: string;
    operatingHours: any[];
    taxRate: number;
    deliveryFee: number;
    deliveryRadius: number;
    minOrderAmount: number;
    preparationTime: number;
    features: {
        onlineOrders: boolean;
        delivery: boolean;
        pickup: boolean;
        dineIn: boolean;
    };
    paymentMethods: string[];
    socialMedia: {
        facebook?: string;
        instagram?: string;
        twitter?: string;
    };
    logo: string;
    theme: {
        primaryColor: string;
        secondaryColor: string;
        backgroundColor: string;
    };
}

// Helper function to convert Firestore timestamps
const convertTimestamp = (timestamp: Timestamp | Date | string | undefined): Date | string => {
    if (timestamp instanceof Timestamp) {
        return timestamp.toDate();
    }
    if (timestamp instanceof Date) {
        return timestamp;
    }
    if (typeof timestamp === 'string') {
        return timestamp;
    }
    // If timestamp is undefined, return current date
    return new Date();
};

const convertToTimestamp = (date: Date | string | undefined): Timestamp | undefined => {
    if (!date) return undefined;
    if (date instanceof Date) {
        return Timestamp.fromDate(date);
    }
    if (typeof date === 'string') {
        return Timestamp.fromDate(new Date(date));
    }
    return undefined;
};

// Type Converters
export const convertToFirestore = {
    order: (order: Order): FirestoreOrder => {
        const firestoreOrder: FirestoreOrder = {
            ...order,
            status: order.status,
            type: order.type,
            estimatedDelivery: convertToTimestamp(order.estimatedDelivery),
            actualDelivery: convertToTimestamp(order.actualDelivery),
            createdAt: convertToTimestamp(order.createdAt),
            updatedAt: convertToTimestamp(order.updatedAt),
        } as FirestoreOrder;
        return firestoreOrder;
    },

    menuItem: (item: MenuItem): FirestoreMenuItem => {
        const firestoreItem: FirestoreMenuItem = {
            ...item,
            imageUrl: item.image,
            createdAt: convertToTimestamp(item.createdAt),
            updatedAt: convertToTimestamp(item.updatedAt),
        } as FirestoreMenuItem;
        return firestoreItem;
    },

    user: (user: User): FirestoreUser => {
        const firestoreUser: FirestoreUser = {
            ...user,
            createdAt: convertToTimestamp(user.createdAt),
            updatedAt: convertToTimestamp(user.updatedAt),
        } as FirestoreUser;
        return firestoreUser;
    },
};

export const convertFromFirestore = {
    order: (firestoreOrder: FirestoreOrder): Order => {
        const order: Order = {
            ...firestoreOrder,
            status: firestoreOrder.status,
            type: firestoreOrder.type,
            paymentMethod: firestoreOrder.paymentMethod,
            paymentStatus: firestoreOrder.paymentStatus,
            statusHistory: [],
            estimatedDelivery: convertTimestamp(firestoreOrder.estimatedDelivery) as Date,
            actualDelivery: convertTimestamp(firestoreOrder.actualDelivery) as Date | undefined,
            createdAt: convertTimestamp(firestoreOrder.createdAt),
            updatedAt: convertTimestamp(firestoreOrder.updatedAt),
            items: firestoreOrder.items.map(item => ({
                ...item,
                customizations: item.customizations || {}
            }))
        };
        return order;
    },

    menuItem: (firestoreItem: FirestoreMenuItem): MenuItem => {
        const menuItem: MenuItem = {
            ...firestoreItem,
            image: firestoreItem.imageUrl,
            createdAt: convertTimestamp(firestoreItem.createdAt),
            updatedAt: convertTimestamp(firestoreItem.updatedAt),
        };
        return menuItem;
    },

    user: (firestoreUser: FirestoreUser): User => {
        const user: User = {
            ...firestoreUser,
            createdAt: convertTimestamp(firestoreUser.createdAt),
            updatedAt: convertTimestamp(firestoreUser.updatedAt),
        };
        return user;
    },
};