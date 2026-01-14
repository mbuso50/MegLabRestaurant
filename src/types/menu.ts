import { Timestamps } from './common';
export interface MenuItem extends Timestamps {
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
    customizable?: boolean;
    sizes?: Array<{
        id: string;
        label: string;
        price: number;
    }>;
    toppings?: Array<{
        id: string;
        label: string;
        price: number;
    }>;
    // For compatibility
    imageUrl?: string;
    province?: string;
    // Add rating properties
    rating?: number;
    ratingCount?: number;
    orderCount?: number;
}

export interface MenuCategory {
    id: string;
    name: string;
    description?: string;
    icon: string;
    image?: string;
    sortOrder: number;
    isActive: boolean;
    items?: MenuItem[];
}

export interface CustomizationOption {
    id: string;
    name: string;
    description?: string;
    price: number;
    isAvailable: boolean;
}

export interface MenuItemCustomization {
    sides: CustomizationOption[];
    drinks: CustomizationOption[];
    extras: CustomizationOption[];
    ingredients: {
        id: string;
        name: string;
        isRemovable: boolean;
        extraPrice?: number;
    }[];
}