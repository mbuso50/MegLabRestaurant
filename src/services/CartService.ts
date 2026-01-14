// src/services/CartService.ts
import { CartItem, CartSummary } from '../types';

export class CartService {
    calculateSummary(items: CartItem[]): CartSummary {
        const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const tax = subtotal * 0.15; // 15% VAT for South Africa
        const deliveryFee = items.length > 0 ? 49.99 : 0; // R49.99 delivery fee
        const serviceFee = subtotal * 0.02; // 2% service fee
        const total = subtotal + tax + deliveryFee + serviceFee;
        const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

        return {
            subtotal,
            tax,
            deliveryFee,
            serviceFee,
            total,
            itemCount,
            totalItems: items.length,
        };
    }

    getItemQuantity(items: CartItem[], itemId: string): number {
        const item = items.find(item => item.id === itemId);
        return item ? item.quantity : 0;
    }

    addItem(items: CartItem[], newItem: Omit<CartItem, 'quantity'>): CartItem[] {
        const cartItem: CartItem = {
            ...newItem,
            quantity: 1,
        };

        // Check if similar item already exists
        const existingItemIndex = items.findIndex(i =>
            i.itemId === newItem.itemId &&
            i.size === newItem.size &&
            JSON.stringify(i.toppings) === JSON.stringify(newItem.toppings) &&
            i.specialInstructions === newItem.specialInstructions
        );

        if (existingItemIndex !== -1) {
            // Update quantity of existing item
            const updatedItems = [...items];
            updatedItems[existingItemIndex] = {
                ...updatedItems[existingItemIndex],
                quantity: updatedItems[existingItemIndex].quantity + 1
            };
            return updatedItems;
        } else {
            // Add new item
            return [...items, cartItem];
        }
    }

    removeItem(items: CartItem[], itemId: string): CartItem[] {
        return items.filter(item => item.id !== itemId);
    }

    updateQuantity(items: CartItem[], itemId: string, quantity: number): CartItem[] {
        return items.map(item =>
            item.id === itemId ? { ...item, quantity } : item
        );
    }

    updateItem(items: CartItem[], itemId: string, updatedItem: CartItem): CartItem[] {
        return items.map(item =>
            item.id === itemId ? updatedItem : item
        );
    }

    clearCart(): CartItem[] {
        return [];
    }

    // Utility methods
    getTotalPrice(items: CartItem[]): number {
        return items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    }

    getItemCount(items: CartItem[]): number {
        return items.length;
    }

    getTotalItems(items: CartItem[]): number {
        return items.reduce((sum, item) => sum + item.quantity, 0);
    }

    formatZAR(amount: number): string {
        return new Intl.NumberFormat('en-ZA', {
            style: 'currency',
            currency: 'ZAR',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }).format(amount);
    }
}