import { OrderStatus, OrderType } from './common';

export interface RevenueData {
    total: number; // ZAR
    daily: { date: string; amount: number }[];
    weekly: { week: string; amount: number }[];
    monthly: { month: string; amount: number }[];
}

export interface OrderAnalytics {
    total: number;
    byStatus: { status: OrderStatus; count: number }[];
    byType: { type: OrderType; count: number }[];
    averageOrderValue: number; // ZAR
    averageItemsPerOrder: number;
}

export interface PopularItem {
    id: string;
    name: string;
    orders: number;
    revenue: number; // ZAR
    quantity: number;
}

export interface DeliveryMetrics {
    onTimeRate: number; // percentage
    averageDeliveryTime: number; // in minutes
    totalDeliveries: number;
    averagePreparationTime: number; // in minutes
}

export interface CustomerAnalytics {
    newCustomers: number;
    returningCustomers: number;
    totalCustomers: number;
    averageOrdersPerCustomer: number;
    customerRetentionRate: number;
}

export interface AnalyticsData {
    period: {
        startDate: Date;
        endDate: Date;
    };
    revenue: RevenueData;
    orders: OrderAnalytics;
    popularItems: PopularItem[];
    deliveryMetrics: DeliveryMetrics;
    customerAnalytics: CustomerAnalytics;
    peakHours: { hour: number; orderCount: number }[];
}