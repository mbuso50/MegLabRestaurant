// app/(orders)/_layout.tsx
import { Stack } from 'expo-router';

export default function OrdersLayout() {
    return (
        <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="OrderDetailScreen" />
            <Stack.Screen name="AddPaymentScreen" />
            <Stack.Screen name="PlacingOrderScreen" />
            <Stack.Screen name="TrackOrderScreen" />
            <Stack.Screen name="OrderHistoryScreen" />
        </Stack>
    );
}