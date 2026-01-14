import { Timestamps } from './common';

export interface RestaurantSettings extends Timestamps {
    id: string;
    name: string;
    address: string;
    phone: string;
    email: string;
    operatingHours: {
        [key: string]: {
            open: string;
            close: string;
            isOpen: boolean;
        };
    };
    taxRate: number;
    deliveryFee: number;
    deliveryRadius: number;
    minOrderAmount: number;
    preparationTime: number;
    features: {
        onlineOrders: boolean;
        reservations: boolean;
        delivery: boolean;
        takeaway: boolean;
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
        accentColor: string;
    };
}

export interface OperatingHours {
    day: string;
    openTime: string;
    closeTime: string;
    isOpen: boolean;
}

