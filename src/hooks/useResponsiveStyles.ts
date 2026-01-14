import { useResponsive } from '../context/ResponsiveContext';
import { StyleSheet, Dimensions } from 'react-native';

export function useResponsiveStyles<T>(
    stylesCreator: (utils: {
        scale: (size: number) => number;
        verticalScale: (size: number) => number;
        moderateScale: (size: number, factor?: number) => number;
        windowWidth: number;
        windowHeight: number;
        isPhone: boolean;
        isTablet: boolean;
        isLandscape: boolean;
        isPortrait: boolean;
    }) => T
): T {
    const responsive = useResponsive();

    return stylesCreator({
        scale: responsive.scale,
        verticalScale: responsive.verticalScale,
        moderateScale: responsive.moderateScale,
        windowWidth: responsive.windowWidth,
        windowHeight: responsive.windowHeight,
        isPhone: responsive.isPhone,
        isTablet: responsive.isTablet,
        isLandscape: responsive.isLandscape,
        isPortrait: responsive.isPortrait,
    });
}

// Responsive StyleSheet creator
export const createResponsiveStyleSheet = <T extends Record<string, any>>(
    styles: (utils: {
        scale: (size: number) => number;
        verticalScale: (size: number) => number;
        moderateScale: (size: number, factor?: number) => number;
        windowWidth: number;
        windowHeight: number;
    }) => T
) => {
    const windowWidth = Dimensions.get('window').width;
    const windowHeight = Dimensions.get('window').height;
    const BASE_WIDTH = 390;
    const BASE_HEIGHT = 844;

    const scale = (size: number) => (windowWidth / BASE_WIDTH) * size;
    const verticalScale = (size: number) => (windowHeight / BASE_HEIGHT) * size;
    const moderateScale = (size: number, factor: number = 0.5) =>
        size + (scale(size) - size) * factor;

    return StyleSheet.create(styles({
        scale,
        verticalScale,
        moderateScale,
        windowWidth,
        windowHeight,
    }));
};