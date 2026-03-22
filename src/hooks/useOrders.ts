import { useState, useCallback, useEffect } from 'react';
import { ServiceFactory } from '@/services';
import { Order, OrderStatus, CreateOrderData } from '@/types';
import { useSafeFetch } from './useSafeFetch';

export const useOrders = (filters?: { status?: OrderStatus }) => {
    const [orderService] = useState(() => ServiceFactory.getOrderService());
    const { data: orders, loading, error, fetchData } = useSafeFetch<Order[]>([]);

    const fetchOrders = useCallback(async () => {
        const allOrders = await orderService.getAll();

        if (filters?.status) {
            return allOrders.filter(order => order.status === filters.status);
        }

        return allOrders;
    }, [orderService, filters]);

    const refresh = useCallback(() => {
        return fetchData(fetchOrders);
    }, [fetchData, fetchOrders]);

    useEffect(() => {
        refresh();
    }, [filters?.status]);

    const createOrder = useCallback(async (orderData: CreateOrderData) => {
        // Create the order first
        const newOrder = await orderService.createOrder(orderData);

        // Then refresh the orders list
        await refresh();

        return newOrder;
    }, [orderService, refresh]);

    const updateStatus = useCallback(async (orderId: string, status: OrderStatus) => {
        // Update the order status
        await orderService.updateStatus(orderId, status);

        // Refresh the orders list
        return await refresh();
    }, [orderService, refresh]);

    return {
        orders: orders || [],
        loading,
        error,
        refresh,
        createOrder,
        updateStatus,
    };
};

export const useOrder = (orderId?: string) => {
    const [orderService] = useState(() => ServiceFactory.getOrderService());
    const { data: order, loading, error, fetchData } = useSafeFetch<Order | null>(null);

    const fetchOrder = useCallback(async () => {
        if (!orderId) throw new Error('Order ID is required');
        const result = await orderService.get(orderId);
        if (!result) throw new Error('Order not found');
        return result;
    }, [orderId, orderService]);

    useEffect(() => {
        if (orderId) {
            fetchData(() => fetchOrder());
        }
    }, [orderId]);

    const updateStatus = useCallback(async (status: OrderStatus) => {
        if (!orderId) throw new Error('No order selected');

        // Update the order
        await orderService.updateStatus(orderId, status);

        // Fetch the updated order
        return await fetchData(() => fetchOrder());
    }, [orderId, orderService, fetchData, fetchOrder]);

    return {
        order: order || null,
        loading,
        error,
        refresh: () => orderId ? fetchData(() => fetchOrder()) : Promise.reject('No order ID'),
        updateStatus,
    };
};