import { Alert } from 'react-native';
import { router } from 'expo-router';

export function validateRouteParams<T extends Record<string, any>>(
    params: T,
    required: (keyof T)[],
    screen: string
): boolean {
    const missing = required.filter(key => !params[key as string]);

    if (missing.length > 0) {
        Alert.alert(
            'Invalid Route',
            `Missing parameters: ${missing.join(', ')}`,
            [{ text: 'OK', onPress: () => router.back() }]
        );
        return false;
    }

    return true;
}
