import { useState, useCallback, useEffect } from 'react';
import { ServiceFactory } from '@/services';
import { MenuItem } from '@/types';
import { useSafeFetch } from './useSafeFetch';

export const useMenu = () => {
    const [menuService] = useState(() => ServiceFactory.getMenuService());
    const { data: menuItems, loading, error, fetchData, setData } = useSafeFetch<MenuItem[]>([]);

    const fetchMenuItems = useCallback(async () => {
        return await menuService.getAll();
    }, [menuService]);

    const refresh = useCallback(() => {
        return fetchData(fetchMenuItems);
    }, [fetchData, fetchMenuItems]);

    useEffect(() => {
        refresh();
    }, []);

    const getByCategory = useCallback(async (category: string) => {
        const items = await menuService.getByCategory(category);
        return items;
    }, [menuService]);

    const getFeatured = useCallback(async () => {
        const items = await menuService.getFeatured();
        return items;
    }, [menuService]);

    const searchItems = useCallback(async (query: string) => {
        const items = await menuService.search(query);
        return items;
    }, [menuService]);

    const getMenuItem = useCallback(async (id: string) => {
        const item = await menuService.get(id);
        return item;
    }, [menuService]);

    // Helper function to fetch and set a single item (useful for detail views)
    const fetchAndSetMenuItem = useCallback(async (id: string) => {
        try {
            const item = await menuService.get(id);
            return item;
        } catch (error) {
            console.error('Error fetching menu item:', error);
            throw error;
        }
    }, [menuService]);

    return {
        menuItems: menuItems || [],
        loading,
        error,
        refresh,
        getByCategory,
        getFeatured,
        searchItems,
        getMenuItem,
        fetchAndSetMenuItem,
        setMenuItems: setData,
    };
};