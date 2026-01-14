import React, { useEffect, useRef } from 'react';
import { LogBox } from 'react-native';

// Suppress common warnings
LogBox.ignoreLogs([
    'Setting a timer',
    'VirtualizedLists should never be nested',
    'FirebaseError',
]);

export function PerformanceMonitor({ children }: { children: React.ReactNode }) {
    const renderCount = useRef(0);

    useEffect(() => {
        renderCount.current += 1;

        if (__DEV__ && renderCount.current > 10) {
            console.warn('Component re-rendered too many times:', renderCount.current);
        }
    });

    return <>{children}</>;
}