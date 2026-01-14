export const colors = {
    primary: {
        orange: '#ec7f13',
        orangeDark: '#d66c0a',
        orangeLight: '#f5a142',
        orangeLighter: '#ffd8b1',
    },
    neutral: {
        background: '#221910',
        surface: '#2C241B',
        surfaceLight: '#54473b',
        border: 'rgba(255, 255, 255, 0.1)',
        borderLight: 'rgba(255, 255, 255, 0.05)',
    },
    text: {
        primary: '#FFFFFF',
        secondary: '#b9ab9d',
        tertiary: '#9ca3af',
        placeholder: '#6b7280',
        disabled: 'rgba(255, 255, 255, 0.3)',
    },
    state: {
        success: '#10B981',
        error: '#EF4444',
        warning: '#F59E0B',
        info: '#3B82F6',
    },
    social: {
        apple: '#000000',
        google: '#4285F4',
        facebook: '#1877F2',
        twitter: '#1DA1F2',
    },
} as const;
export const gradients = {
    primary: ['#ec7f13', '#f5a142'],
    background: ['#221910', '#2a1f14', '#221910'],
    overlay: ['transparent', 'rgba(34, 25, 16, 0.9)'],
    button: ['#ec7f13', '#f5a142'],
} as const;
export const shadows = {
    small: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    medium: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
    },
    large: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 16,
        elevation: 8,
    },
    orange: {
        shadowColor: '#ec7f13',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.2,
        shadowRadius: 16,
        elevation: 8,
    },
} as const;
export const borderRadius = {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
    round: 9999,
} as const;
export const spacing = {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
    xxxl: 64,
} as const;
export const typography = {
    family: {
        regular: 'System',
        medium: 'System',
        bold: 'System',
        light: 'System',
    },
    size: {
        xs: 12,
        sm: 14,
        base: 16,
        lg: 18,
        xl: 20,
        '2xl': 24,
        '3xl': 30,
        '4xl': 36,
        '5xl': 48,
    },
    weight: {
        light: '300',
        regular: '400',
        medium: '500',
        semibold: '600',
        bold: '700',
        extrabold: '800',
    },
    lineHeight: {
        tight: 1.2,
        normal: 1.5,
        relaxed: 1.75,
    },
} as const;
export const animations = {
    duration: {
        fast: 150,
        normal: 300,
        slow: 500,
    },
    easing: {
        linear: [0, 0, 1, 1],
        ease: [0.25, 0.1, 0.25, 1],
        easeIn: [0.42, 0, 1, 1],
        easeOut: [0, 0, 0.58, 1],
        easeInOut: [0.42, 0, 0.58, 1],
    },
} as const;

export const isValidHexColor = (color: string): boolean => {
    const hexRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
    return hexRegex.test(color);
};
export const isValidRgbColor = (color: string): boolean => {
    const rgbRegex = /^rgb\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*\)$/;
    const rgbaRegex = /^rgba\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*,\s*(0|1|0?\.\d+)\s*\)$/;
    return rgbRegex.test(color) || rgbaRegex.test(color);
};
export const getContrastRatio = (color1: string, color2: string): number => {
    const hexToRgb = (hex: string) => {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : null;
    };

    const rgb1 = hexToRgb(color1);
    const rgb2 = hexToRgb(color2);

    if (!rgb1 || !rgb2) return 1;

    const getLuminance = (r: number, g: number, b: number) => {
        const [rs, gs, bs] = [r, g, b].map(c => {
            c /= 255;
            return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
        });
        return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
    };

    const l1 = getLuminance(rgb1.r, rgb1.g, rgb1.b);
    const l2 = getLuminance(rgb2.r, rgb2.g, rgb2.b);

    const lighter = Math.max(l1, l2);
    const darker = Math.min(l1, l2);
    return (lighter + 0.05) / (darker + 0.05);
};

export const hasSufficientContrast = (
    textColor: string,
    backgroundColor: string,
    minRatio: number = 4.5
): boolean => {
    const ratio = getContrastRatio(textColor, backgroundColor);
    return ratio >= minRatio;
};

export type ColorTheme = typeof colors;
export type GradientTheme = typeof gradients;
export type ShadowTheme = typeof shadows;
export type TypographyTheme = typeof typography;

export const theme = {
    colors,
    gradients,
    shadows,
    borderRadius,
    spacing,
    typography,
    animations,
} as const;