// app/(orders)/_layout.tsx
import { Stack } from 'expo-router';

export default function OrdersLayout() {
    return (
        <Stack
            screenOptions={{
                headerShown: false,
                animation: 'slide_from_right',
                contentStyle: { backgroundColor: '#221910' },
            }}
        >
            {/* Names must exactly match the filenames (case-sensitive on Android) */}
            <Stack.Screen name="OrderHistoryScreen" />
            <Stack.Screen name="OrderDetailScreen" />
            <Stack.Screen name="TrackOrderScreen" />
            <Stack.Screen name="PlacingOrderScreen" />
        </Stack>
    );
}