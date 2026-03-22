import { CartItem, CartSummary } from '../types/cart';
import { BaseService } from './BaseService';

export class CartService extends BaseService<CartItem[]> {
    protected storageKey = 'cart';

    calculateSummary(items: CartItem[]): CartSummary {
        const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const tax = subtotal * 0.15;
        const deliveryFee = items.length > 0 ? 50 : 0;
        const total = subtotal + tax + deliveryFee;
        const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

        return {
            subtotal,
            tax,
            deliveryFee,
            total,
            itemCount,
            totalItems: items.length,
        };
    }

    addItem(items: CartItem[], newItem: CartItem): CartItem[] {
        const existingIndex = items.findIndex(item => item.id === newItem.id);

        if (existingIndex !== -1) {
            const updatedItems = [...items];
            updatedItems[existingIndex].quantity += newItem.quantity;
            return updatedItems;
        }

        return [...items, newItem];
    }

    removeItem(items: CartItem[], itemId: string): CartItem[] {
        return items.filter(item => item.id !== itemId);
    }

    updateQuantity(items: CartItem[], itemId: string, quantity: number): CartItem[] {
        return items.map(item =>
            item.id === itemId ? { ...item, quantity } : item
        );
    }

    clearCart(): CartItem[] {
        return [];
    }

    getTotalPrice(items: CartItem[]): number {
        return items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    }

    getItemCount(items: CartItem[]): number {
        return items.length;
    }

    getTotalItems(items: CartItem[]): number {
        return items.reduce((sum, item) => sum + item.quantity, 0);
    }
}