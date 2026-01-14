import { useState, useCallback, useRef } from 'react';
import { Alert } from 'react-native';

interface FetchOptions<T> {
    showError?: boolean;
    successMessage?: string;
    onSuccess?: (data: T) => void;
    onError?: (error: any) => void;
    showSuccess?: boolean;
}

interface FetchState<T> {
    data: T | null;
    loading: boolean;
    error: string | null;
}

export class FetchController<T> {
    private setStateCallback: (updater: (prevState: FetchState<T>) => FetchState<T>) => void;

    constructor(setter: (updater: (prevState: FetchState<T>) => FetchState<T>) => void) {
        this.setStateCallback = setter;
    }

    private setState(state: Partial<FetchState<T>>) {
        this.setStateCallback(prev => ({ ...prev, ...state }));
    }

    async execute(
        fetchFunction: () => Promise<T>,
        options: FetchOptions<T> = {}
    ): Promise<T> {
        const {
            showError = true,
            successMessage,
            onSuccess,
            onError,
            showSuccess = false
        } = options;

        this.setState({ loading: true, error: null });

        try {
            const data = await fetchFunction();

            this.setState({ data, loading: false, error: null });

            if (showSuccess && successMessage) {
                Alert.alert('Success', successMessage);
            }

            if (onSuccess) {
                onSuccess(data);
            }

            return data;
        } catch (error: any) {
            const errorMessage = error.message || 'An error occurred';

            this.setState({ loading: false, error: errorMessage });

            if (showError) {
                Alert.alert('Error', errorMessage);
            }

            if (onError) {
                onError(error);
            }

            throw error;
        }
    }

    reset() {
        this.setState({ data: null, loading: false, error: null });
    }

    setData(data: T) {
        this.setState({ data });
    }
}

export function useSafeFetch<T>(initialData: T | null = null) {
    const [state, setState] = useState<FetchState<T>>({
        data: initialData,
        loading: false,
        error: null,
    });

    const controller = useRef(new FetchController<T>(setState)).current;

    const fetchData = useCallback((
        fetchFunction: () => Promise<T>,
        options?: FetchOptions<T>
    ) => {
        return controller.execute(fetchFunction, options);
    }, [controller]);

    const reset = useCallback(() => {
        controller.reset();
    }, [controller]);

    const setData = useCallback((data: T) => {
        controller.setData(data);
    }, [controller]);

    return {
        ...state,
        fetchData,
        reset,
        setData,
    };
}

// Factory pattern for typed fetch hooks
export const createFetchHook = <T>(initialData?: T) => {
    return () => useSafeFetch<T>(initialData || null);
};

// Convenience hooks
export const useFetch = useSafeFetch;