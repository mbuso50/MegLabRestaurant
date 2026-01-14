import React, { ReactNode } from 'react';
import { View, StyleSheet } from 'react-native';
import { useResponsive } from '../context/ResponsiveContext';
import { spacing } from '../utils/responsive';

interface ResponsiveGridProps {
    children: ReactNode;
    columns?: number | { xs?: number; sm?: number; md?: number; lg?: number; xl?: number };
    spacing?: keyof typeof spacing | number;
    itemMinWidth?: number;
    alignItems?: 'flex-start' | 'center' | 'flex-end' | 'stretch';
    style?: any;
}

export function ResponsiveGrid({
    children,
    columns = 2,
    spacing: gridSpacing = 'md',
    itemMinWidth = 120,
    alignItems = 'stretch',
    style,
}: ResponsiveGridProps) {
    const { deviceSize, windowWidth, isPhone } = useResponsive();

    // Determine column count
    const getColumnCount = (): number => {
        if (typeof columns === 'number') return columns;

        const sizeMap: Record<string, 'xs' | 'sm' | 'md' | 'lg' | 'xl'> = {
            xs: 'xs', sm: 'sm', md: 'md', lg: 'lg', xl: 'xl'
        };

        const currentSize = sizeMap[deviceSize] || 'md';
        return columns[currentSize] || 2;
    };

    const columnCount = getColumnCount();
    const spacingValue = typeof gridSpacing === 'number'
        ? gridSpacing
        : spacing[gridSpacing];

    // Auto-calculate columns based on available width
    const calculatedColumns = Math.max(
        1,
        Math.floor((windowWidth - spacingValue * 2) / (itemMinWidth + spacingValue))
    );

    const finalColumns = Math.min(columnCount, calculatedColumns);
    const itemWidth = (windowWidth - spacingValue * (finalColumns + 1)) / finalColumns;

    const childrenArray = React.Children.toArray(children);

    return (
        <View style={[styles.container, { alignItems }, style]}>
            <View style={styles.row}>
                {childrenArray.map((child, index) => (
                    <View
                        key={index}
                        style={[
                            styles.item,
                            {
                                width: itemWidth,
                                marginHorizontal: spacingValue / 2,
                                marginBottom: spacingValue,
                            },
                        ]}
                    >
                        {child}
                    </View>
                ))}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    row: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'flex-start',
    },
    item: {
        flexShrink: 0,
    },
});