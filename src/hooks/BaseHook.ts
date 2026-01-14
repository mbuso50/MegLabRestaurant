import { useState, useCallback } from 'react';

export abstract class BaseHook<T> {
    protected data: T | null = null;
    protected loading = false;
    protected error: string | null = null;

    protected setState(state: Partial<{ data: T | null; loading: boolean; error: string | null }>) {
        if (state.data !== undefined) this.data = state.data;
        if (state.loading !== undefined) this.loading = state.loading;
        if (state.error !== undefined) this.error = state.error;
    }

    protected getState() {
        return {
            data: this.data,
            loading: this.loading,
            error: this.error
        };
    }

    protected abstract initialize(): void;
}