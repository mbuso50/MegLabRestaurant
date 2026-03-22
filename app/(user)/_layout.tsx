// app/(user)/_layout.tsx
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';

export default function UserLayout() {
    return (
        <>
            <StatusBar style="light" backgroundColor="#221910" />
            <Stack
                screenOptions={{
                    headerShown: false,
                    animation: 'slide_from_right',
                    contentStyle: { backgroundColor: '#221910' },
                }}
            >
                <Stack.Screen name="HomeTabs" />
                <Stack.Screen name="HomeScreen" />
                <Stack.Screen name="FoodDetailScreen" />
                <Stack.Screen name="CartFlow" />
                <Stack.Screen name="ProfileScreen" />
            </Stack>
        </>
    );
}