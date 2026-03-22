import React, { ReactNode } from 'react';
import { Text, TextProps } from 'react-native';
import { useResponsive } from '@/context/ResponsiveContext';
import {
    fontSize,
    fontSizeNumbers,
    responsiveFontSizeVariants,
} from '@/utils/responsive';

// Simple type definitions to avoid complex unions
type FontVariant =
    | keyof typeof fontSize
    | keyof typeof fontSizeNumbers
    | keyof typeof responsiveFontSizeVariants;

interface ResponsiveTextProps extends TextProps {
    children: ReactNode;
    variant?: FontVariant;
    scaleWithDevice?: boolean;
    allowFontScaling?: boolean;
    color?: string;
    align?: 'auto' | 'left' | 'right' | 'center' | 'justify';
    weight?: 'normal' | 'bold' | '100' | '200' | '300' | '400' | '500' | '600' | '700' | '800' | '900';
}

export function ResponsiveText({
    children,
    variant = 'base',
    scaleWithDevice = true,
    allowFontScaling = true,
    color = '#ffffff',
    align = 'left',
    weight = 'normal',
    style,
    ...props
}: ResponsiveTextProps) {
    const { scale, isPhone } = useResponsive();

    const getFontStyle = () => {
        // Check in order of preference
        if (variant in fontSize) {
            const key = variant as keyof typeof fontSize;
            return fontSize[key];
        }

        if (variant in responsiveFontSizeVariants) {
            const key = variant as keyof typeof responsiveFontSizeVariants;
            return responsiveFontSizeVariants[key];
        }

        if (variant in fontSizeNumbers) {
            const key = variant as keyof typeof fontSizeNumbers;
            const size = fontSizeNumbers[key];
            return {
                fontSize: size,
                lineHeight: size * 1.5,
            };
        }

        // Default fallback
        return fontSize.base;
    };

    const baseStyle = getFontStyle();
    let fontSizeValue: number = baseStyle.fontSize;
    let lineHeightValue: number = baseStyle.lineHeight;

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