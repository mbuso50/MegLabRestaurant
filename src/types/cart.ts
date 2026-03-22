
export interface CartItem {
    id: string;
    menuItemId: string;
    name: string;
    price: number;
    quantity: number;
    image?: string;
    description?: string;
    category?: string;
    selectedSize?: string;
    selectedToppings?: string[];
    selectedAddons?: string[];
    specialInstructions?: string;

    // Metadata
    addedAt: Date;
    updatedAt: Date;
}

export interface CartSummary {
    subtotal: number;
    tax: number;
    deliveryFee: number;
    total: number;
    itemCount: number;
    totalItems: number;
}

export interface CartState {
    items: CartItem[];
    total: number;
    itemCount: number;
    lastUpdated: Date;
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
    getCartSummary: () => CartSummary;
}