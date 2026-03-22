import { useState, useCallback, useEffect } from 'react';
import { ServiceFactory } from '@/services';
import { User } from '@/types';
import { useSafeFetch } from './useSafeFetch';

export const useUser = (userId?: string) => {
    const [userService] = useState(() => ServiceFactory.getUserService());
    const { data: user, loading, error, fetchData } = useSafeFetch<User | null>(null);

    const fetchUser = useCallback(async (id?: string) => {
        const targetId = id || userId;
        if (!targetId) throw new Error('User ID is required');

        const result = await userService.get(targetId);
        if (!result) throw new Error('User not found');
        return result;
    }, [userId, userService]);

    const refresh = useCallback(() => {
        if (userId) {
            return fetchData(() => fetchUser(userId));
        }
        return Promise.reject('No user ID provided');
    }, [userId, fetchData, fetchUser]);

    useEffect(() => {
        if (userId) {
            refresh();
        }
    }, [userId]);

    const updateProfile = useCallback(async (updates: Partial<User>) => {
        if (!userId) throw new Error('No user selected');

        return await fetchData(
            async () => {
                await userService.update(userId, updates);
                return fetchUser(userId);
            },
            { successMessage: 'Profile updated successfully!' }
        );
    }, [userId, userService, fetchData, fetchUser]);

    const checkAdminStatus = useCallback(async (): Promise<boolean> => {
        if (!userId) return false;
        return await userService.isAdmin(userId);
    }, [userId, userService]);

    return {
        user: user || null,
        loading,
        error,
        refresh,
        updateProfile,
        checkAdminStatus,
        isAdmin: user?.role === 'admin',
    };
};