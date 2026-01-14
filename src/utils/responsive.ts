import { Dimensions, Platform } from 'react-native';
import { useResponsive } from '../context/ResponsiveContext';

export const isIOS = Platform.OS === 'ios';
export const isAndroid = Platform.OS === 'android';

export const useDeviceType = () => {
    const { isPhone, isTablet, deviceSize } = useResponsive();
    return { isPhone, isTablet, deviceSize };
};

export const useOrientation = () => {
    const { isLandscape, isPortrait, orientation } = useResponsive();
    return { isLandscape, isPortrait, orientation };
};

export const spacing = {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
    xxxl: 64,
};

export const fontSize = {
    h1: { fontSize: 32, lineHeight: 40 },
    h2: { fontSize: 28, lineHeight: 36 },
    h3: { fontSize: 24, lineHeight: 32 },
    h4: { fontSize: 20, lineHeight: 28 },
    h5: { fontSize: 18, lineHeight: 24 },
    bodyLarge: { fontSize: 16, lineHeight: 24 },
    body: { fontSize: 14, lineHeight: 20 },
    bodySmall: { fontSize: 12, lineHeight: 16 },
    caption: { fontSize: 10, lineHeight: 14 },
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
        const { width } = Dimensions.get('window');
        if (width < 576) return base * 0.75;
        if (width < 768) return base;
        if (width < 992) return base * 1.25;
        return base * 1.5;
    },

    margin: (base: number = 16): number => {
        const { width } = Dimensions.get('window');
        if (width < 576) return base * 0.5;
        if (width < 768) return base * 0.75;
        if (width < 992) return base;
        return base * 1.25;
    },
};