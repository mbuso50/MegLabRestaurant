import { Address, OrderStatus, OrderType, PaymentMethod, PaymentStatus, Timestamps } from './common';
import { CartItem } from './cart';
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
}

export interface OrderStatusHistory {
    status: OrderStatus;
    timestamp: Date;
    note?: string;
    updatedBy?: string;
}

export interface Order extends Timestamps {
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
    total: number;
    currency: 'ZAR';
    status: OrderStatus;
    statusHistory: OrderStatusHistory[];
    type: OrderType;
    tableNumber?: string;
    address?: Address;
    deliveryInstructions?: string;
    paymentMethod: PaymentMethod;
    paymentStatus: PaymentStatus;
    paymentId?: string;
    specialInstructions?: string;
    estimatedDelivery: Date;
    actualDelivery?: Date;
    preparationTime?: number; // in minutes
}

export interface OrderSummary {
    id: string;
    orderNumber: string;
    total: number; // ZAR
    status: OrderStatus;
    itemCount: number;
    createdAt: Date;
    estimatedDelivery: Date;
    userName: string;
}

export interface DeliveryTracking {
    orderId: string;
    currentStatus: OrderStatus;
    driverId?: string;
    driverName?: string;
    driverPhone?: string;
    vehicleNumber?: string;
    location?: {
        latitude: number;
        longitude: number;
        address: string;
    };
    estimatedArrival: Date;
    lastUpdated: Date;
}

// Data transfer objects
export interface CreateOrderData {
    userId: string;
    userName: string;
    userEmail: string;
    userPhone: string;
    items: OrderItem[];
    subtotal: number;
    tax: number;
    deliveryFee: number;
    discount: number;
    total: number;
    type: OrderType;
    tableNumber?: string;
    address?: Address;
    deliveryInstructions?: string;
    paymentMethod: PaymentMethod;
    paymentStatus?: PaymentStatus;
    specialInstructions?: string;
    estimatedDelivery?: Date;
}

export interface UpdateOrderData {
    status?: OrderStatus;
    type?: OrderType;
    tableNumber?: string;
    address?: Address;
    deliveryInstructions?: string;
    paymentStatus?: PaymentStatus;
    specialInstructions?: string;
    actualDelivery?: Date;
    preparationTime?: number;
}