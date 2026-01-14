import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function UserLayout() {
    return (
        <>
            <StatusBar style="light" backgroundColor="#221910" />
            <Stack
                screenOptions={{
                    headerShown: false,
                    contentStyle: { backgroundColor: '#221910' },
                    animation: 'slide_from_right',
                }}
            >
                <Stack.Screen name="HomeScreen" />
                <Stack.Screen name="ProfileScreen" />
                <Stack.Screen name="CartScreen" />
                <Stack.Screen name="CategoryScreen" />
                <Stack.Screen name="CheckoutScreen" />
                <Stack.Screen name="FoodDetailScreen" />
                <Stack.Screen name="NotificationsScreen" />
                <Stack.Screen name="AddAddressScreen" />
                <Stack.Screen name="EditCartItemScreen" />
            </Stack>
        </>
    );
}