// src/validation/color.ts
export const COLORS = {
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
} as const;

export const isValidHexColor = (color: string): boolean => {
    return /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(color);
};

export const isValidRgbColor = (color: string): boolean => {
    const rgbRegex = /^rgb\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*\)$/;
    const rgbaRegex = /^rgba\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*,\s*(0|1|0?\.\d+)\s*\)$/;
    return rgbRegex.test(color) || rgbaRegex.test(color);
};

export const hasSufficientContrast = (
    textColor: string,
    backgroundColor: string,
    minRatio: number = 4.5
): boolean => {
    const getLuminance = (hex: string): number => {
        const hexColor = hex.replace('#', '');
        const rgb = parseInt(hexColor, 16);
        const r = ((rgb >> 16) & 255) / 255;
        const g = ((rgb >> 8) & 255) / 255;
        const b = (rgb & 255) / 255;
        
        const [rs, gs, bs] = [r, g, b].map(c => 
            c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
        );
        
        return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
    };
    
    const l1 = getLuminance(textColor);
    const l2 = getLuminance(backgroundColor);
    const lighter = Math.max(l1, l2);
    const darker = Math.min(l1, l2);
    
    return (lighter + 0.05) / (darker + 0.05) >= minRatio;
};