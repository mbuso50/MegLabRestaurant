import { useState, useEffect, useCallback } from 'react';
import { Alert } from 'react-native';
import {
    getOrders as getFirestoreOrders,
    getOrder as getFirestoreOrder,
    createOrder as createFirestoreOrder,
    updateOrder as updateFirestoreOrder,
    updateOrderStatus as updateFirestoreOrderStatus,
    deleteOrder as deleteFirestoreOrder,
    subscribeToOrders as subscribeToFirestoreOrders,
    getOrdersCountByStatus as getFirestoreOrdersCountByStatus,
    getTodaysOrders as getFirestoreTodaysOrders,
    FirestoreOrder,
    CreateFirestoreOrderData,
    UpdateFirestoreOrderData,
} from '../services/firebase/orders';
import {
    Order,
    OrderStatus,
    OrderType,
    CreateOrderData,
    UpdateOrderData
} from '../types';

// Type Conversion Functions
const convertToFirestoreOrder = (orderData: CreateOrderData): CreateFirestoreOrderData => {
    return {
        customerName: orderData.userName,
        customerEmail: orderData.userEmail,
        customerPhone: orderData.userPhone,
        type: orderData.type,
        items: orderData.items.map(item => ({
            menuItemId: item.menuItemId,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            specialInstructions: item.customizations?.notes
        })),
        subtotal: orderData.subtotal,
        tax: orderData.tax,
        total: orderData.total,
        deliveryAddress: orderData.address ?
            `${orderData.address.street}, ${orderData.address.city}, ${orderData.address.postalCode}` :
            undefined,
        notes: orderData.specialInstructions,
    };
};

const convertFromFirestoreOrder = (firestoreOrder: FirestoreOrder): Order => {
    return {
        id: firestoreOrder.id,
        orderNumber: firestoreOrder.orderNumber,
        userId: '', // You'll need to get this from your auth context
        userName: firestoreOrder.customerName,
        userEmail: firestoreOrder.customerEmail || '',
        userPhone: firestoreOrder.customerPhone || '',
        items: firestoreOrder.items.map(item => ({
            id: item.menuItemId,
            menuItemId: item.menuItemId,
            name: item.name,
            quantity: item.quantity,
            price: item.price,
            total: item.price * item.quantity,
            customizations: item.specialInstructions ? {
                notes: item.specialInstructions,
                sides: [],
                drinks: [],
                extras: [],
                removedIngredients: []
            } : undefined
        })),
        subtotal: firestoreOrder.subtotal,
        tax: firestoreOrder.tax,
        deliveryFee: 0, // You'll need to calculate this
        discount: 0,
        total: firestoreOrder.total,
        currency: 'ZAR',
        status: firestoreOrder.status,
        statusHistory: [], // You'll need to implement this
        type: firestoreOrder.type,
        tableNumber: firestoreOrder.tableNumber,
        deliveryInstructions: firestoreOrder.deliveryAddress,
        paymentMethod: 'cash', // Default
        paymentStatus: 'pending',
        specialInstructions: firestoreOrder.notes,
        estimatedDelivery: new Date(Date.now() + 30 * 60000), // 30 minutes from now
        createdAt: firestoreOrder.createdAt,
        updatedAt: firestoreOrder.updatedAt,
    };
};

// Simple fetch hook
function useFetch<T>() {
    const [data, setData] = useState<T | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const execute = async (
        fetchFunction: () => Promise<T>,
        options?: {
            showError?: boolean;
            successMessage?: string;
        }
    ) => {
        setLoading(true);
        setError(null);

        try {
            const result = await fetchFunction();
            setData(result);

            if (options?.successMessage) {
                Alert.alert('Success', options.successMessage);
            }

            return result;
        } catch (err: any) {
            const errorMessage = err.message || 'An error occurred';
            setError(errorMessage);

            if (options?.showError !== false) {
                Alert.alert('Error', errorMessage);
            }

            throw err;
        } finally {
            setLoading(false);
        }
    };

    const reset = () => {
        setData(null);
        setLoading(false);
        setError(null);
    };

    return { data, loading, error, execute, reset, setData };
}

export const useOrders = (filters?: { status?: OrderStatus; type?: OrderType }) => {
    const { data: orders, loading, error, execute } = useFetch<Order[]>();

    const fetchOrders = useCallback(async () => {
        const firestoreOrders = await getFirestoreOrders(filters);
        const convertedOrders = firestoreOrders.map(convertFromFirestoreOrder);
        return convertedOrders;
    }, [filters]);

    useEffect(() => {
        const loadOrders = async () => {
            await execute(fetchOrders);
        };
        loadOrders();
    }, [filters?.status, filters?.type]);

    return {
        orders: orders || [],
        loading,
        error,
        refresh: () => execute(fetchOrders)
    };
};

export const useRealTimeOrders = (filters?: { status?: OrderStatus; type?: OrderType }) => {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let unsubscribe: () => void;

        try {
            unsubscribe = subscribeToFirestoreOrders(
                (firestoreOrders: FirestoreOrder[]) => {
                    const convertedOrders = firestoreOrders.map(convertFromFirestoreOrder);
                    setOrders(convertedOrders);
                    setLoading(false);
                    setError(null);
                },
                filters
            );
        } catch (err: any) {
            setError(err.message);
            setLoading(false);
            console.error('Error subscribing to orders:', err);
        }

        return () => {
            if (unsubscribe) {
                unsubscribe();
            }
        };
    }, [filters?.status, filters?.type]);

    return { orders, loading, error };
};

export const useOrder = (orderId: string | null) => {
    const { data: order, loading, error, execute } = useFetch<Order>();

    const fetchOrder = useCallback(async () => {
        if (!orderId) throw new Error('Order ID is required');
        const firestoreOrder = await getFirestoreOrder(orderId);
        if (!firestoreOrder) throw new Error('Order not found');
        return convertFromFirestoreOrder(firestoreOrder);
    }, [orderId]);

    useEffect(() => {
        if (!orderId) return;

        const loadOrder = async () => {
            await execute(fetchOrder);
        };
        loadOrder();
    }, [orderId]);

    return {
        order: order || null,
        loading,
        error,
        refresh: () => orderId ? execute(fetchOrder) : Promise.reject('No order ID')
    };
};

export const useOrderOperations = () => {
    const { execute: executeCreate } = useFetch<Order>();
    const { execute: executeUpdate } = useFetch<void>();

    const createNewOrder = async (orderData: CreateOrderData) => {
        const firestoreData = convertToFirestoreOrder(orderData);
        const firestoreOrder = await createFirestoreOrder(firestoreData);
        const convertedOrder = convertFromFirestoreOrder(firestoreOrder);

        return executeCreate(async () => convertedOrder, {
            successMessage: 'Order created successfully!'
        });
    };

    const updateExistingOrder = async (orderId: string, updateData: UpdateOrderData) => {
        const firestoreUpdateData: UpdateFirestoreOrderData = {
            status: updateData.status,
            notes: updateData.specialInstructions,
        };

        return executeUpdate(() => updateFirestoreOrder(orderId, firestoreUpdateData), {
            successMessage: 'Order updated successfully!'
        });
    };

    const changeOrderStatus = async (orderId: string, status: OrderStatus) => {
        return executeUpdate(() => updateFirestoreOrderStatus(orderId, status), {
            successMessage: 'Order status updated!'
        });
    };

    const removeOrder = async (orderId: string) => {
        return executeUpdate(() => deleteFirestoreOrder(orderId), {
            successMessage: 'Order deleted successfully!'
        });
    };

    return {
        createOrder: createNewOrder,
        updateOrder: updateExistingOrder,
        updateOrderStatus: changeOrderStatus,
        deleteOrder: removeOrder,
    };
};

export const useOrdersCount = () => {
    const { data: counts, loading, error, execute } = useFetch<Record<OrderStatus, number>>();

    useEffect(() => {
        const loadCounts = async () => {
            await execute(() => getFirestoreOrdersCountByStatus());
        };
        loadCounts();
    }, []);

    return {
        counts: counts || {
            'pending': 0,
            'confirmed': 0,
            'preparing': 0,
            'ready': 0,
            'delivering': 0,
            'delivered': 0,
            'cancelled': 0,
        },
        loading,
        error,
        refresh: () => execute(() => getFirestoreOrdersCountByStatus())
    };
};

export const useTodaysOrders = () => {
    const { data: orders, loading, error, execute } = useFetch<Order[]>();

    const fetchTodaysOrders = useCallback(async () => {
        const firestoreOrders = await getFirestoreTodaysOrders();
        return firestoreOrders.map(convertFromFirestoreOrder);
    }, []);

    useEffect(() => {
        const loadTodaysOrders = async () => {
            await execute(fetchTodaysOrders);
        };
        loadTodaysOrders();
    }, []);

    return {
        orders: orders || [],
        loading,
        error,
        refresh: () => execute(fetchTodaysOrders)
    };
};

// Re-export types
export type { OrderStatus, OrderType };