import { useState, useCallback, useEffect } from 'react';
import { ServiceFactory } from '@/services';
import { CartItem, CartSummary } from '@/types';
import { useSafeFetch } from './useSafeFetch';

export const useCart = () => {
    const [cartService] = useState(() => ServiceFactory.getCartService());
    const { data: cartItems, loading, error, fetchData, setData } = useSafeFetch<CartItem[]>([]);

    const loadCart = useCallback(async () => {
        const cached = await cartService.getCached();
        return cached || [];
    }, [cartService]);

    const saveCart = useCallback(async (items: CartItem[]) => {
        await cartService.cache(items);
        setData(items);
    }, [cartService, setData]);

    const refresh = useCallback(() => {
        return fetchData(loadCart);
    }, [fetchData, loadCart]);

    useEffect(() => {
        refresh();
    }, []);

    const addToCart = useCallback(async (item: CartItem) => {
        const currentItems = cartItems || [];
        const updatedItems = cartService.addItem(currentItems, item);
        await saveCart(updatedItems);
        return updatedItems;
    }, [cartItems, cartService, saveCart]);

    const removeFromCart = useCallback(async (itemId: string) => {
        const currentItems = cartItems || [];
        const updatedItems = cartService.removeItem(currentItems, itemId);
        await saveCart(updatedItems);
        return updatedItems;
    }, [cartItems, cartService, saveCart]);

    const updateQuantity = useCallback(async (itemId: string, quantity: number) => {
        const currentItems = cartItems || [];
        const updatedItems = cartService.updateQuantity(currentItems, itemId, quantity);
        await saveCart(updatedItems);
        return updatedItems;
    }, [cartItems, cartService, saveCart]);

    const clearCart = useCallback(async () => {
        const updatedItems = cartService.clearCart();
        await saveCart(updatedItems);
        return updatedItems;
    }, [cartService, saveCart]);

    const getSummary = useCallback((): CartSummary => {
        return cartService.calculateSummary(cartItems || []);
    }, [cartItems, cartService]);

    const getItemCount = useCallback((): number => {
        return cartService.getItemCount(cartItems || []);
    }, [cartItems, cartService]);

    const getTotalItems = useCallback((): number => {
        return cartService.getTotalItems(cartItems || []);
    }, [cartItems, cartService]);

    return {
        cartItems: cartItems || [],
        loading,
        error,
        refresh,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        getSummary,
        getItemCount,
        getTotalItems,
    };
};