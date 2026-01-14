// src/context/CartContext.tsx - UPDATED VERSION
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CartItem } from '../types';

// Make sure this interface is exported
export interface CartContextType {
    items: CartItem[];
    addItem: (item: CartItem) => Promise<void>;
    updateItem: (item: CartItem) => Promise<void>;
    removeItem: (itemId: string) => Promise<void>;
    clearCart: () => Promise<void>;
    getCartTotal: () => number;
    itemCount: number;
    cartTotal: number;
}

// Remove the duplicate interface declaration if it exists
// interface CartContextType { ... } // Remove this if it exists

const CartContext = createContext<CartContextType | undefined>(undefined);

interface CartProviderProps {
    children: ReactNode;
}

export const CartProvider: React.FC<CartProviderProps> = ({ children }) => {
    const [items, setItems] = useState<CartItem[]>([]);

    // Load cart from storage on mount
    useEffect(() => {
        loadCartFromStorage();
    }, []);

    // Save cart to storage whenever items change
    useEffect(() => {
        saveCartToStorage();
    }, [items]);

    const loadCartFromStorage = async () => {
        try {
            const storedCart = await AsyncStorage.getItem('cart');
            if (storedCart) {
                const parsedCart = JSON.parse(storedCart);
                setItems(parsedCart);
            }
        } catch (error) {
            console.error('Error loading cart from storage:', error);
        }
    };

    const saveCartToStorage = async () => {
        try {
            await AsyncStorage.setItem('cart', JSON.stringify(items));
        } catch (error) {
            console.error('Error saving cart to storage:', error);
        }
    };

    const addItem = async (item: CartItem) => {
        setItems(prevItems => {
            // Check if item already exists with same ID, size, and toppings
            const existingItem = prevItems.find(i =>
                i.itemId === item.itemId &&
                i.size === item.size &&
                JSON.stringify(i.toppings) === JSON.stringify(item.toppings)
            );

            if (existingItem) {
                // Update quantity if item exists
                return prevItems.map(i =>
                    i.id === existingItem.id
                        ? { ...i, quantity: i.quantity + item.quantity }
                        : i
                );
            }

            // Add new item
            return [...prevItems, item];
        });
    };

    const updateItem = async (item: CartItem) => {
        setItems(prevItems =>
            prevItems.map(i => i.id === item.id ? item : i)
        );
    };

    const removeItem = async (itemId: string) => {
        setItems(prevItems => prevItems.filter(item => item.id !== itemId));
    };

    const clearCart = async () => {
        setItems([]);
        try {
            await AsyncStorage.removeItem('cart');
        } catch (error) {
            console.error('Error clearing cart from storage:', error);
        }
    };

    const getCartTotal = () => {
        return items.reduce((total, item) => total + (item.price * item.quantity), 0);
    };

    const getItemCount = () => {
        return items.reduce((count, item) => count + item.quantity, 0);
    };

    // Calculate values
    const cartTotal = getCartTotal();
    const itemCount = getItemCount();

    return (
        <CartContext.Provider value={{
            items,
            addItem,
            updateItem,
            removeItem,
            clearCart,
            getCartTotal,
            itemCount,
            cartTotal
        }}>
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
};