// app/(user)/_layout.tsx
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
                {/* Combined Screens */}
                <Stack.Screen name="HomeTabs" />
                <Stack.Screen name="CartFlow" />
                <Stack.Screen name="FoodDetail" />
                <Stack.Screen name="Profile" />
            </Stack>
        </>
    );
}