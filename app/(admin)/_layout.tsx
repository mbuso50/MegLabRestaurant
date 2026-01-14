import React from 'react';
import { Stack } from 'expo-router';
import AdminRouteGuard from './AdminRouteGuard';
import { StatusBar } from 'react-native';

export default function AdminLayout() {
    return (
        <>
            <StatusBar barStyle="light-content" backgroundColor="#221910" />
            <AdminRouteGuard>
                <Stack screenOptions={{
                    headerShown: false,
                    animation: 'slide_from_right',
                    contentStyle: { backgroundColor: '#221910' }
                }}>
                    <Stack.Screen
                        name="AdminDashboardScreen"
                        options={{ title: 'Admin Dashboard' }}
                    />
                    <Stack.Screen
                        name="MenuManagement"
                        options={{ title: 'Menu Management' }}
                    />
                    <Stack.Screen
                        name="OrderManagement"
                        options={{ title: 'Order Management' }}
                    />
                    <Stack.Screen
                        name="AnalyticsScreen"
                        options={{ title: 'Analytics' }}
                    />
                    <Stack.Screen
                        name="AddMenuItem"
                        options={{ title: 'Add Menu Item' }}
                    />
                    <Stack.Screen
                        name="OrderDetails"
                        options={{ title: 'Order Details' }}
                    />
                </Stack>
            </AdminRouteGuard>
        </>
    );
}