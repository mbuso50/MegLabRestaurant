import { useState, useCallback } from 'react';
import { Alert } from 'react-native';

export interface FetchOptions<T> {
    showError?: boolean;
    successMessage?: string;
    onSuccess?: (data: T) => void;
    onError?: (error: any) => void;
    showSuccess?: boolean;
}

export function useSafeFetch<T>(initialData: T | null = null) {
    const [state, setState] = useState({
        data: initialData,
        loading: false,
        error: null as string | null,
    });

    const fetchData = useCallback(async (
        fetchFunction: () => Promise<T>,
        options: FetchOptions<T> = {}
    ): Promise<T> => {
        const {
            showError = true,
            successMessage,
            onSuccess,
            onError,
            showSuccess = false
        } = options;

        setState(prev => ({ ...prev, loading: true, error: null }));

        try {
            const data = await fetchFunction();

            setState({ data, loading: false, error: null });

            if (showSuccess && successMessage) {
                Alert.alert('Success', successMessage);
            }

            onSuccess?.(data);
            return data;
        } catch (error: any) {
            const errorMessage = error.message || 'An error occurred';

            setState(prev => ({ ...prev, loading: false, error: errorMessage }));

            if (showError) {
                Alert.alert('Error', errorMessage);
            }

            onError?.(error);
            throw error;
        }
    }, []);

    const reset = useCallback(() => {
        setState({
            data: initialData,
            loading: false,
            error: null,
        });
    }, [initialData]);

    const setData = useCallback((data: T) => {
        setState(prev => ({ ...prev, data }));
    }, []);

    return {
        ...state,
        fetchData,
        reset,
        setData,
    };
}

export function useServiceFetch<S, T>(
    service: S,
    methodName: keyof S,
    initialData?: T
) {
    const [state, setState] = useState({
        data: initialData || null as T | null,
        loading: false,
        error: null as string | null,
    });

    const execute = useCallback(async (...args: any[]): Promise<T> => {
        setState(prev => ({ ...prev, loading: true, error: null }));

        try {
            const method = (service as any)[methodName];
            if (typeof method !== 'function') {
                throw new Error(`Method ${String(methodName)} not found on service`);
            }

            const result = await method.call(service, ...args);
            setState(prev => ({ ...prev, data: result, loading: false }));
            return result;
        } catch (error: any) {
            const errorMessage = error.message || 'An error occurred';
            setState(prev => ({ ...prev, error: errorMessage, loading: false }));
            throw error;
        }
    }, [service, methodName]);

    const reset = useCallback(() => {
        setState({
            data: initialData || null,
            loading: false,
            error: null
        });
    }, [initialData]);

    return {
        ...state,
        execute,
        reset,
    };
}