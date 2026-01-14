import { MenuItem } from './menu';

export interface CartItemMetadata {
    addedAt: string;
    province?: string;
    preparationTime?: number;
}

export interface CartItem {
    id: string;
    itemId: string;
    name: string;
    price: number;
    quantity: number;
    image?: string;
    description?: string;
    category?: string;

    size?: string;
    toppings?: string[];
    toppingObjects?: {
        id: string;
        name: string;
        price: number;
        selected: boolean;
    }[];
    specialInstructions?: string;
    customization?: {
        size?: string;
        toppings?: string[];
        instructions?: string;
    };

    spiceLevel?: string;
    notes?: string;
    originalPrice?: number;

    metadata?: CartItemMetadata;

    addedAt?: Date;
    updatedAt?: Date;
}

export interface CartSummary {
    subtotal: number;
    tax: number;
    deliveryFee: number;
    serviceFee: number;
    total: number;
    itemCount: number;
    totalItems: number;
}

export interface CartState {
    items: CartItem[];
    total: number;
    itemCount: number;
}

export interface CartContextType {
    items: CartItem[];
    total: number;
    itemCount: number;
    addItem: (item: CartItem) => Promise<void>;
    removeItem: (itemId: string) => Promise<void>;
    updateItem: (item: CartItem) => Promise<void>;
    clearCart: () => Promise<void>;
    getItemTotal: (item: CartItem) => number;
}