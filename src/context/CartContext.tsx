// src/context/CartContext.tsx
import { useCart as useCartHook } from '@/hooks/useCart';
import { CartItem } from '@/types';
import React, { createContext, ReactNode, useContext } from 'react';

export interface CartContextType {
  items: CartItem[];
  loading: boolean;
  error: string | null;
  addItem: (item: CartItem) => Promise<void>;
  updateItem: (item: CartItem) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  getCartTotal: () => number;
  itemCount: number;
  cartTotal: number;
  refreshCart: () => Promise<void>;
  getSummary: () => any;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

interface CartProviderProps {
  children: ReactNode;
}

export const CartProvider: React.FC<CartProviderProps> = ({ children }) => {
  const {
    cartItems: items,
    loading,
    error,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getSummary,
    refresh,
    getItemCount,
  } = useCartHook();

  const addItem = async (item: CartItem): Promise<void> => {
    await addToCart(item);
  };

  // updateItem now accepts the full CartItem — extracts id and quantity internally
  const updateItem = async (item: CartItem): Promise<void> => {
    await updateQuantity(item.id, item.quantity);
  };

  const removeItem = async (itemId: string): Promise<void> => {
    await removeFromCart(itemId);
  };

  const clearCartHandler = async (): Promise<void> => {
    await clearCart();
  };

  const getCartTotal = (): number => {
    const summary = getSummary();
    return summary?.total || 0;
  };

  const refreshCart = async (): Promise<void> => {
    await refresh();
  };

  const contextValue: CartContextType = {
    items: items || [],
    loading: loading || false,
    error,
    addItem,
    updateItem,
    removeItem,
    clearCart: clearCartHandler,
    getCartTotal,
    itemCount: getItemCount(),
    cartTotal: getCartTotal(),
    refreshCart,
    getSummary,
  };

  return (
    <CartContext.Provider value={contextValue}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = (): CartContextType => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
};