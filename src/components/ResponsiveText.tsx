import React, { ReactNode } from 'react';
import { Text, TextProps, StyleSheet } from 'react-native';
import { useResponsive } from '../context/ResponsiveContext';
import { fontSize } from '../utils/responsive';

interface ResponsiveTextProps extends TextProps {
    children: ReactNode;
    variant?: keyof typeof fontSize;
    scaleWithDevice?: boolean;
    allowFontScaling?: boolean;
    color?: string;
    align?: 'auto' | 'left' | 'right' | 'center' | 'justify';
    weight?: 'normal' | 'bold' | '100' | '200' | '300' | '400' | '500' | '600' | '700' | '800' | '900';
}

export function ResponsiveText({
    children,
    variant = 'body',
    scaleWithDevice = true,
    allowFontScaling = true,
    color = '#333333',
    align = 'left',
    weight = 'normal',
    style,
    ...props
}: ResponsiveTextProps) {
    const { scale, isPhone } = useResponsive();
    const baseStyle = fontSize[variant];

    let fontSizeValue = baseStyle.fontSize;
    let lineHeightValue = baseStyle.lineHeight;

    // Scale font sizes for tablets
    if (scaleWithDevice && !isPhone) {
        fontSizeValue = scale(fontSizeValue);
        lineHeightValue = scale(lineHeightValue);
    }

    return (
        <Text
            allowFontScaling={allowFontScaling}
            style={[
                {
                    fontSize: fontSizeValue,
                    lineHeight: lineHeightValue,
                    color,
                    textAlign: align,
                    fontWeight: weight,
                },
                style,
            ]}
            {...props}
        >
            {children}
        </Text>
    );
}