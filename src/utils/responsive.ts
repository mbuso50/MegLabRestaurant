import { Dimensions, Platform, PixelRatio } from 'react-native';

export const screenWidth = Dimensions.get('window').width;
export const screenHeight = Dimensions.get('window').height;
export const isIOS = Platform.OS === 'ios';
export const isAndroid = Platform.OS === 'android';
export const isTablet = (): boolean => screenWidth >= 768;
export const isLandscape = (): boolean => screenWidth > screenHeight;
export const isSmallDevice = screenWidth < 375;
export const isMediumDevice = screenWidth >= 375 && screenWidth < 414;
export const isLargeDevice = screenWidth >= 414;

const guidelineBaseWidth = 390;
const guidelineBaseHeight = 844;

export const scale = (size: number): number => {
    const scaledWidth = screenWidth / guidelineBaseWidth;
    return PixelRatio.roundToNearestPixel(size * Math.min(scaledWidth, 2));
};

export const verticalScale = (size: number): number => {
    const scaledHeight = screenHeight / guidelineBaseHeight;
    return PixelRatio.roundToNearestPixel(size * scaledHeight);
};

export const moderateScale = (size: number, factor: number = 0.5): number => {
    return size + (scale(size) - size) * factor;
};

export const wp = (percentage: number): number => {
    return PixelRatio.roundToNearestPixel((screenWidth * percentage) / 100);
};

export const hp = (percentage: number): number => {
    return PixelRatio.roundToNearestPixel((screenHeight * percentage) / 100);
};

export const getFontScale = (): number => {
    return PixelRatio.getFontScale();
};

export const responsiveFontSize = (size: number): number => {
    const scaleFactor = screenWidth / guidelineBaseWidth;
    return PixelRatio.roundToNearestPixel(size * scaleFactor);
};

export const spacing = {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
    xxxl: 64,
} as const;

export type SpacingKey = keyof typeof spacing;

// CORRECTED: fontSize should be an object with fontSize and lineHeight
export const fontSize = {
    xs: { fontSize: 12, lineHeight: 16 },
    sm: { fontSize: 14, lineHeight: 20 },
    base: { fontSize: 16, lineHeight: 24 },
    lg: { fontSize: 18, lineHeight: 28 },
    xl: { fontSize: 20, lineHeight: 28 },
    '2xl': { fontSize: 24, lineHeight: 32 },
    '3xl': { fontSize: 30, lineHeight: 36 },
    '4xl': { fontSize: 36, lineHeight: 40 },
    '5xl': { fontSize: 48, lineHeight: 48 },
} as const;

// For backward compatibility with older fontSize format (just numbers)
export const fontSizeNumbers = {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
    '4xl': 36,
    '5xl': 48,
} as const;

// Responsive font size variants for convenience
export const responsiveFontSizeVariants = {
    body: fontSize.base,
    title: fontSize.xl,
    subtitle: fontSize.lg,
    caption: fontSize.sm,
    button: fontSize.base,
} as const;

export type FontSizeVariant = keyof typeof fontSize;
export type FontSizeNumberVariant = keyof typeof fontSizeNumbers;
export type ResponsiveFontSizeVariant = keyof typeof responsiveFontSizeVariants;

// Helper type to get fontSize number from any variant
export type AnyFontSizeVariant = FontSizeVariant | FontSizeNumberVariant | ResponsiveFontSizeVariant;

// Adaptive utilities
export const responsiveValue = <T>(
    phone: T,
    tablet: T,
    landscape?: T
): T => {
    if (isLandscape() && landscape !== undefined) return landscape;
    return isTablet() ? tablet : phone;
};

export const adaptive = {
    columnCount: (size: 'xs' | 'sm' | 'md' | 'lg' | 'xl' = 'md'): number => {
        switch (size) {
            case 'xs': return 1;
            case 'sm': return 2;
            case 'md': return 3;
            case 'lg': return 4;
            case 'xl': return 5;
            default: return 2;
        }
    },

    padding: (base: number = 16): number => {
        if (screenWidth < 576) return base * 0.75;
        if (screenWidth < 768) return base;
        if (screenWidth < 992) return base * 1.25;
        return base * 1.5;
    },

    margin: (base: number = 16): number => {
        if (screenWidth < 576) return base * 0.5;
        if (screenWidth < 768) return base * 0.75;
        if (screenWidth < 992) return base;
        return base * 1.25;
    },
};

export const responsivePadding = (size: number): number => moderateScale(size);
export const responsiveMargin = (size: number): number => moderateScale(size);