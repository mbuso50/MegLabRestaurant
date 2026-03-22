import React, { createContext, useContext, ReactNode } from 'react';
import { CartItem } from '@/types';
import { useCart as useCartHook } from '@/hooks/useCart';

export interface CartContextType {
  items: CartItem[];
  loading: boolean;
  error: string | null;
  addItem: (item: CartItem) => Promise<void>;
  updateItem: (itemId: string, quantity: number) => Promise<void>;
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
  } = useCartHook(); // Removed getTotalItems

  const addItem = async (item: CartItem): Promise<void> => {
    await addToCart(item);
  };

  const updateItem = async (itemId: string, quantity: number): Promise<void> => {
    await updateQuantity(itemId, quantity);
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

  const getSummaryHandler = () => {
    return getSummary();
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
    getSummary: getSummaryHandler,
  };

  return (
    <CartContext.Provider value={contextValue}>
      {children}
    </CartContext.Provider>
  );
};

export const useCartContext = (): CartContextType => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCartContext must be used within CartProvider');
  }
  return context;
};