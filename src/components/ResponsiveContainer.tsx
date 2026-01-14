import React from 'react';
import { View, ViewProps, Dimensions } from 'react-native';

interface ResponsiveContainerProps extends ViewProps {
    safeArea?: boolean;
    centerContent?: boolean;
    backgroundColor?: string;
}

// Fallback scaling function if useResponsive is not available
const fallbackScale = (size: number): number => {
    const { width } = Dimensions.get('window');
    const BASE_WIDTH = 390;
    return (width / BASE_WIDTH) * size;
};

export function ResponsiveContainer({
    safeArea = false,
    centerContent = false,
    backgroundColor = '#ffffff',
    style,
    children,
    ...props
}: ResponsiveContainerProps) {
    // Try to get isPhone, but have fallback values
    let isPhone = true;

    // Try to use the responsive hook if available, but don't crash if not
    try {
        // Dynamic import to avoid circular dependencies
        const { useResponsive } = require('../context/ResponsiveContext');
        const responsive = useResponsive();
        isPhone = responsive.isPhone;
    } catch (error) {
        // Use fallback
        const { width } = Dimensions.get('window');
        isPhone = width < 768; // md breakpoint
    }

    return (
        <View
            style={[
                {
                    flex: 1,
                    backgroundColor,
                },
                centerContent && {
                    justifyContent: 'center',
                    alignItems: 'center',
                },
                style,
            ]}
            {...props}
        >
            {children}
        </View>
    );
}