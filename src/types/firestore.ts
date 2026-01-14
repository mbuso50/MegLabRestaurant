import { Timestamp } from 'firebase/firestore';
import { BaseDocument } from './BaseRepository';
import { User } from './user';
import { MenuItem } from './menu';
import { Order, OrderItem } from './order';
import { RestaurantSettings } from './restaurant';

export interface FirestoreDocument extends BaseDocument { }

export interface FirestoreUser extends Omit<User, 'createdAt' | 'updatedAt' | 'deletedAt'>, FirestoreDocument {
    uid: string;
    role: 'admin' | 'staff' | 'customer';
}

export interface FirestoreMenuItem extends Omit<MenuItem, 'createdAt' | 'updatedAt' | 'deletedAt'>, FirestoreDocument {
    price: number;
    available: boolean;
    featured: boolean;
}

export interface FirestoreOrder extends Omit<Order, 'createdAt' | 'updatedAt' | 'estimatedDelivery' | 'actualDelivery' | 'deletedAt'>, FirestoreDocument {
    orderNumber: string;
    status: Order['status'];
    total: number;
    currency: 'ZAR';
    estimatedDelivery?: Timestamp | Date;
    actualDelivery?: Timestamp | Date;
    discount: number;
    userPhone: string;
    // Add type property that matches Order interface
    type: Order['type'];
}

export interface FirestoreRestaurantSettings extends Omit<RestaurantSettings, 'createdAt' | 'updatedAt' | 'deletedAt'>, FirestoreDocument { }

export const COLLECTIONS = {
    USERS: 'users',
    MENU_ITEMS: 'menuItems',
    ORDERS: 'orders',
    RESTAURANT_SETTINGS: 'restaurantSettings',
    STAFF: 'staff',
    CATEGORIES: 'categories',
    COUPONS: 'coupons',
    ANALYTICS: 'analytics',
} as const;

export type CollectionName = typeof COLLECTIONS[keyof typeof COLLECTIONS];