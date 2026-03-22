import { Timestamps } from './common';

export interface MenuItem extends Timestamps {
    id: string;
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

    // Customization options
    sizes?: MenuSizeOption[];
    toppings?: MenuToppingOption[];
    addons?: MenuAddonOption[];

    // Analytics
    popularity: number;
    rating?: number;
    ratingCount?: number;
    orderCount?: number;
}

export interface MenuSizeOption {
    id: string;
    label: string;
    price: number;
    description?: string;
}

export interface MenuToppingOption {
    id: string;
    label: string;
    price: number;
    category?: string;
}

export interface MenuAddonOption {
    id: string;
    label: string;
    price: number;
    type: 'side' | 'drink' | 'extra';
}

export interface MenuCategory {
    id: string;
    name: string;
    description?: string;
    icon: string;
    image?: string;
    sortOrder: number;
    isActive: boolean;
    itemCount?: number;
}