import { Timestamps } from './common';

export interface OperatingHours {
    day: string;
    openTime: string;
    closeTime: string;
    isOpen: boolean;
}

export interface RestaurantSettings extends Timestamps {
    id: string;
    name: string;
    address: string;
    phone: string;
    email: string;
    operatingHours: OperatingHours[];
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