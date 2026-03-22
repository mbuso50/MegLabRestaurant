import { Address, OrderStatus, OrderType, PaymentMethod, PaymentStatus, Timestamps } from './common';

export interface OrderItem {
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
    preparationTime?: number;
    driverId?: string;
    driverName?: string;
}

export interface OrderSummary {
    id: string;
    orderNumber: string;
    total: number;
    status: OrderStatus;
    itemCount: number;
    createdAt: Date;
    estimatedDelivery: Date;
    userName: string;
    type: OrderType;
}

export interface CreateOrderData {
    type: OrderType;
    userId: string;
    userName: string;
    userEmail: string;
    userPhone: string;
    items: OrderItem[];
    address?: Address;
    deliveryInstructions?: string;
    paymentMethod: PaymentMethod;
    specialInstructions?: string;
    tableNumber?: string;
}

export interface UpdateOrderData {
    status?: OrderStatus;
    preparationTime?: number;
    driverId?: string;
    driverName?: string;
    actualDelivery?: Date;
}

export type { OrderStatus, OrderType };