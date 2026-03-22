// File: app/(admin)/AdminTabNavigator.tsx
import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Platform,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter, usePathname } from 'expo-router';
import { COLORS } from '@/validation/color';

const TAB_ITEMS = [
    {
        id: 'dashboard',
        label: 'Dashboard',
        icon: 'dashboard',
        route: '/(admin)/AdminDashboardScreen',
    },
    {
        id: 'menu',
        label: 'Menu',
        icon: 'restaurant-menu',
        route: '/(admin)/MenuManagementScreen',
    },
    {
        id: 'orders',
        label: 'Orders',
        icon: 'receipt-long',
        route: '/(admin)/OrderManagementScreen',
    },
    {
        id: 'analytics',
        label: 'Analytics',
        icon: 'analytics',
        route: '/(admin)/AnalyticsScreen',
    },
    {
        id: 'profile',
        label: 'Profile',
        icon: 'person',
        route: '/(admin)/Profile',
    },
];

export default function AdminTabNavigator() {
    const router = useRouter();
    const pathname = usePathname();
    const [activeTab, setActiveTab] = useState(getActiveTabId(pathname));

    function getActiveTabId(currentPath: string): string {
        if (currentPath.includes('/MenuManagementScreen')) return 'menu';
        if (currentPath.includes('/OrderManagementScreen')) return 'orders';
        if (currentPath.includes('/AnalyticsScreen')) return 'analytics';
        if (currentPath.includes('/Profile')) return 'profile';
        return 'dashboard';
    }

    const handleTabPress = (tabId: string, route: string) => {
        setActiveTab(tabId);
        router.push(route as any);
    };

    return (
        <View style={styles.container}>
            {TAB_ITEMS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                    <TouchableOpacity
                        key={tab.id}
                        style={styles.tabItem}
                        onPress={() => handleTabPress(tab.id, tab.route)}
                    >
                        <View style={[styles.iconContainer, isActive && styles.activeIconContainer]}>
                            <MaterialIcons
                                name={tab.icon as any}
                                size={24}
                                color={isActive ? COLORS.primary.orange : COLORS.text.secondary}
                            />
                        </View>
                        <Text style={[styles.tabLabel, isActive && styles.activeTabLabel]}>
                            {tab.label}
                        </Text>
                    </TouchableOpacity>
                );
            })}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        backgroundColor: COLORS.neutral.background,
        borderTopWidth: 1,
        borderTopColor: COLORS.neutral.border,
        paddingVertical: 8,
        paddingBottom: Platform.OS === 'ios' ? 34 : 8,
    },
    tabItem: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 8,
    },
    iconContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 4,
    },
    activeIconContainer: {
        backgroundColor: 'rgba(236, 127, 19, 0.1)',
    },
    tabLabel: {
        fontSize: 11,
        color: COLORS.text.secondary,
        fontWeight: '500',
    },
    activeTabLabel: {
        color: COLORS.primary.orange,
        fontWeight: '600',
    },
});