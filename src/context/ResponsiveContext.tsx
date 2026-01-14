import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Dimensions, ScaledSize, Platform } from 'react-native';

// Device size categories
export type DeviceSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type Orientation = 'portrait' | 'landscape';

export interface ResponsiveContextType {
    windowWidth: number;
    windowHeight: number;
    screenWidth: number;
    screenHeight: number;
    deviceSize: DeviceSize;
    orientation: Orientation;
    isPhone: boolean;
    isTablet: boolean;
    isLandscape: boolean;
    isPortrait: boolean;
    platform: 'ios' | 'android' | 'web';
    scale: (size: number) => number;
    verticalScale: (size: number) => number;
    moderateScale: (size: number, factor?: number) => number;
}

const ResponsiveContext = createContext<ResponsiveContextType | undefined>(undefined);

// Breakpoints based on width (in dp)
const BREAKPOINTS = {
    xs: 0,
    sm: 576, md: 768, lg: 992, xl: 1200,
};

const BASE_WIDTH = 390;
const BASE_HEIGHT = 844;

export function ResponsiveProvider({ children }: { children: ReactNode }) {
    const [dimensions, setDimensions] = useState({
        window: Dimensions.get('window'),
        screen: Dimensions.get('screen'),
    });

    useEffect(() => {
        const subscription = Dimensions.addEventListener('change', ({ window, screen }) => {
            setDimensions({ window, screen });
        });
        return () => subscription?.remove();
    }, []);

    const { window, screen } = dimensions;
    const windowWidth = window.width;
    const windowHeight = window.height;
    const screenWidth = screen.width;
    const screenHeight = screen.height;

    // Determine device size based on width
    const getDeviceSize = (width: number): DeviceSize => {
        if (width < BREAKPOINTS.sm) return 'xs';
        if (width < BREAKPOINTS.md) return 'sm';
        if (width < BREAKPOINTS.lg) return 'md';
        if (width < BREAKPOINTS.xl) return 'lg';
        return 'xl';
    };

    // Determine orientation
    const getOrientation = (width: number, height: number): Orientation => {
        return width > height ? 'landscape' : 'portrait';
    };

    const deviceSize = getDeviceSize(windowWidth);
    const orientation = getOrientation(windowWidth, windowHeight);
    const isPhone = windowWidth < BREAKPOINTS.md;
    const isTablet = windowWidth >= BREAKPOINTS.md;
    const isLandscape = orientation === 'landscape';
    const isPortrait = orientation === 'portrait';
    const platform = Platform.OS as 'ios' | 'android' | 'web';

    // Scaling functions
    const scale = (size: number): number => {
        const scaleFactor = windowWidth / BASE_WIDTH;
        return size * scaleFactor;
    };

    const verticalScale = (size: number): number => {
        const scaleFactor = windowHeight / BASE_HEIGHT;
        return size * scaleFactor;
    };

    const moderateScale = (size: number, factor: number = 0.5): number => {
        const scaleFactor = windowWidth / BASE_WIDTH;
        return size + (scaleFactor - 1) * size * factor;
    };

    const contextValue: ResponsiveContextType = {
        windowWidth,
        windowHeight,
        screenWidth,
        screenHeight,
        deviceSize,
        orientation,
        isPhone,
        isTablet,
        isLandscape,
        isPortrait,
        platform,
        scale,
        verticalScale,
        moderateScale,
    };

    return (
        <ResponsiveContext.Provider value={contextValue}>
            {children}
        </ResponsiveContext.Provider>
    );
}

export function useResponsive(): ResponsiveContextType {
    const context = useContext(ResponsiveContext);
    if (!context) {
        throw new Error('useResponsive must be used within ResponsiveProvider');
    }
    return context;
}