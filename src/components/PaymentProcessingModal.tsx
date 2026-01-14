// src/components/PaymentProcessingModal.tsx
import React, { useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Modal,
    ActivityIndicator,
    Animated,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

interface PaymentProcessingModalProps {
    visible: boolean;
    onClose: () => void;
    paymentMethod: string;
}

export default function PaymentProcessingModal({
    visible,
    onClose,
    paymentMethod,
}: PaymentProcessingModalProps) {
    const spinValue = new Animated.Value(0);

    useEffect(() => {
        const spinAnimation = Animated.loop(
            Animated.timing(spinValue, {
                toValue: 1,
                duration: 1000,
                useNativeDriver: true,
            })
        );

        if (visible) {
            spinAnimation.start();
        }

        return () => {
            spinAnimation.stop();
        };
    }, [visible]);

    const spin = spinValue.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '360deg'],
    });

    return (
        <Modal
            visible={visible}
            transparent={true}
            animationType="fade"
            onRequestClose={onClose}
        >
            <View style={styles.overlay}>
                <View style={styles.modalContainer}>
                    <View style={styles.iconContainer}>
                        <Animated.View style={{ transform: [{ rotate: spin }] }}>
                            <MaterialIcons name="payment" size={48} color="#ec7f13" />
                        </Animated.View>
                    </View>

                    <Text style={styles.title}>Processing Payment</Text>
                    <Text style={styles.subtitle}>
                        Please wait while we process your {paymentMethod} payment
                    </Text>

                    <ActivityIndicator size="large" color="#ec7f13" style={styles.spinner} />

                    <Text style={styles.note}>
                        Do not close this window or navigate away
                    </Text>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    modalContainer: {
        backgroundColor: '#2a2016',
        borderRadius: 20,
        padding: 30,
        alignItems: 'center',
        width: '100%',
        maxWidth: 320,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    iconContainer: {
        marginBottom: 20,
    },
    title: {
        color: 'white',
        fontSize: 22,
        fontWeight: '700',
        marginBottom: 10,
        textAlign: 'center',
    },
    subtitle: {
        color: '#9ca3af',
        fontSize: 14,
        textAlign: 'center',
        marginBottom: 30,
        lineHeight: 20,
    },
    spinner: {
        marginBottom: 20,
    },
    note: {
        color: '#6b7280',
        fontSize: 12,
        fontStyle: 'italic',
        textAlign: 'center',
    },
});