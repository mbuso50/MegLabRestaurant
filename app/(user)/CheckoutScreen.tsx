// app/(user)/CheckoutScreen.tsx - Updated with PayPal integration
import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    SafeAreaView,
    StatusBar,
    Alert,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { createOrderWithItems } from '../../src/services/paypalService';
import PaymentProcessingModal from '../../src/components/PaymentProcessingModal';
import { CartItem } from '../../src/types';

interface CheckoutData {
    items: CartItem[];
    subtotal: number;
    tax: number;
    deliveryFee: number;
    total: number;
    deliveryAddress: string;
}

export default function CheckoutScreen() {
    const router = useRouter();
    const params = useLocalSearchParams();

    const [checkoutData] = useState<CheckoutData>({
        items: JSON.parse(params.items as string || '[]'),
        subtotal: parseFloat(params.subtotal as string || '0'),
        tax: parseFloat(params.tax as string || '0'),
        deliveryFee: parseFloat(params.deliveryFee as string || '0'),
        total: parseFloat(params.total as string || '0'),
        deliveryAddress: params.deliveryAddress as string || '',
    });

    const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [showPayPalModal, setShowPayPalModal] = useState(false);

    const handleBack = () => {
        router.back();
    };

    const handleSelectPaymentMethod = (method: string) => {
        setSelectedPaymentMethod(method);
    };

    const handlePlaceOrder = async () => {
        if (!selectedPaymentMethod) {
            Alert.alert('Error', 'Please select a payment method');
            return;
        }

        setIsProcessing(true);

        try {
            switch (selectedPaymentMethod) {
                case 'paypal':
                    await handlePayPalPayment();
                    break;
                case 'card':
                    // Navigate to AddPaymentScreen first
                    router.push({
                        pathname: '/(orders)/AddPaymentScreen',
                        params: {
                            returnToCheckout: 'true',
                            checkoutData: JSON.stringify(checkoutData),
                        }
                    });
                    break;
                case 'cash':
                    await handleCashPayment();
                    break;
                default:
                    Alert.alert('Error', 'Payment method not supported');
            }
        } catch (error) {
            Alert.alert('Payment Failed', 'There was an error processing your payment. Please try again.');
        } finally {
            setIsProcessing(false);
        }
    };

    const handlePayPalPayment = async () => {
        setShowPayPalModal(true);

        try {
            // Create PayPal order with items
            const result = await createOrderWithItems(
                checkoutData.items.map(item => ({
                    name: item.name,
                    price: item.price,
                    quantity: item.quantity,
                })),
                checkoutData.tax,
                checkoutData.deliveryFee
            );

            if (result.success && result.orderId) {
                // For now, simulate successful payment
                Alert.alert(
                    'Payment Successful',
                    'Your PayPal payment was processed successfully!',
                    [
                        {
                            text: 'Continue',
                            onPress: () => {
                                setShowPayPalModal(false);
                                // Navigate to order confirmation
                                router.push({
                                    pathname: '/(orders)/PlacingOrderScreen',
                                    params: {
                                        paymentMethod: 'PayPal',
                                        transactionId: result.transactionId,
                                        items: JSON.stringify(checkoutData.items),
                                        subtotal: checkoutData.subtotal.toString(),
                                        tax: checkoutData.tax.toString(),
                                        deliveryFee: checkoutData.deliveryFee.toString(),
                                        total: checkoutData.total.toString(),
                                        deliveryAddress: checkoutData.deliveryAddress,
                                    },
                                });
                            },
                        },
                    ]
                );
            } else {
                throw new Error(result.error || 'Failed to create PayPal order');
            }
        } catch (error) {
            Alert.alert(
                'Payment Failed',
                error instanceof Error ? error.message : 'Could not process PayPal payment'
            );
            setShowPayPalModal(false);
        }
    };

    const handleCashPayment = async () => {
        Alert.alert(
            'Cash Payment',
            'You have selected Cash on Delivery. Please have the exact amount ready for the delivery person.',
            [
                {
                    text: 'Cancel',
                    style: 'cancel',
                },
                {
                    text: 'Place Order',
                    onPress: () => {
                        router.push({
                            pathname: '/(orders)/PlacingOrderScreen',
                            params: {
                                paymentMethod: 'Cash on Delivery',
                                items: JSON.stringify(checkoutData.items),
                                subtotal: checkoutData.subtotal.toString(),
                                tax: checkoutData.tax.toString(),
                                deliveryFee: checkoutData.deliveryFee.toString(),
                                total: checkoutData.total.toString(),
                                deliveryAddress: checkoutData.deliveryAddress,
                            },
                        });
                    },
                },
            ]
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#221910" />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={handleBack} style={styles.backButton}>
                    <MaterialIcons name="arrow-back" size={24} color="white" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Checkout</Text>
                <View style={styles.headerRight} />
            </View>

            <ScrollView style={styles.content}>
                {/* Order Summary */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Order Summary</Text>
                    {checkoutData.items.map((item) => (
                        <View key={item.id} style={styles.orderItem}>
                            <Text style={styles.itemName}>{item.name}</Text>
                            <Text style={styles.itemPrice}>
                                R{(item.price * item.quantity).toFixed(2)}
                            </Text>
                        </View>
                    ))}
                    <View style={styles.divider} />
                    <View style={styles.totalRow}>
                        <Text style={styles.totalLabel}>Total</Text>
                        <Text style={styles.totalAmount}>R{checkoutData.total.toFixed(2)}</Text>
                    </View>
                </View>

                {/* Payment Methods */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Payment Method</Text>

                    <TouchableOpacity
                        style={[
                            styles.paymentOption,
                            selectedPaymentMethod === 'paypal' && styles.paymentOptionSelected,
                        ]}
                        onPress={() => handleSelectPaymentMethod('paypal')}
                    >
                        <View style={styles.paymentOptionContent}>
                            <MaterialIcons
                                name="account-balance"
                                size={24}
                                color="#003087"
                            />
                            <View style={styles.paymentTextContainer}>
                                <Text style={styles.paymentOptionTitle}>PayPal</Text>
                                <Text style={styles.paymentOptionDescription}>
                                    Pay securely with your PayPal account
                                </Text>
                            </View>
                        </View>
                        <MaterialIcons
                            name={
                                selectedPaymentMethod === 'paypal'
                                    ? 'radio-button-checked'
                                    : 'radio-button-unchecked'
                            }
                            size={24}
                            color={selectedPaymentMethod === 'paypal' ? '#ec7f13' : '#666'}
                        />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[
                            styles.paymentOption,
                            selectedPaymentMethod === 'card' && styles.paymentOptionSelected,
                        ]}
                        onPress={() => handleSelectPaymentMethod('card')}
                    >
                        <View style={styles.paymentOptionContent}>
                            <MaterialIcons name="credit-card" size={24} color="#666" />
                            <View style={styles.paymentTextContainer}>
                                <Text style={styles.paymentOptionTitle}>Credit/Debit Card</Text>
                                <Text style={styles.paymentOptionDescription}>
                                    Pay with your card
                                </Text>
                            </View>
                        </View>
                        <MaterialIcons
                            name={
                                selectedPaymentMethod === 'card'
                                    ? 'radio-button-checked'
                                    : 'radio-button-unchecked'
                            }
                            size={24}
                            color={selectedPaymentMethod === 'card' ? '#ec7f13' : '#666'}
                        />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[
                            styles.paymentOption,
                            selectedPaymentMethod === 'cash' && styles.paymentOptionSelected,
                        ]}
                        onPress={() => handleSelectPaymentMethod('cash')}
                    >
                        <View style={styles.paymentOptionContent}>
                            <MaterialIcons name="attach-money" size={24} color="#666" />
                            <View style={styles.paymentTextContainer}>
                                <Text style={styles.paymentOptionTitle}>Cash on Delivery</Text>
                                <Text style={styles.paymentOptionDescription}>
                                    Pay when you receive your order
                                </Text>
                            </View>
                        </View>
                        <MaterialIcons
                            name={
                                selectedPaymentMethod === 'cash'
                                    ? 'radio-button-checked'
                                    : 'radio-button-unchecked'
                            }
                            size={24}
                            color={selectedPaymentMethod === 'cash' ? '#ec7f13' : '#666'}
                        />
                    </TouchableOpacity>
                </View>

                {/* Delivery Address */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Delivery Address</Text>
                    <View style={styles.addressContainer}>
                        <MaterialIcons name="location-on" size={20} color="#ec7f13" />
                        <Text style={styles.addressText}>{checkoutData.deliveryAddress}</Text>
                    </View>
                </View>

                {/* Terms */}
                <View style={styles.termsContainer}>
                    <Text style={styles.termsText}>
                        By placing your order, you agree to our Terms of Service and Privacy Policy.
                        Your payment will be processed securely.
                    </Text>
                </View>
            </ScrollView>

            {/* Footer */}
            <View style={styles.footer}>
                <View style={styles.footerTotal}>
                    <Text style={styles.footerTotalLabel}>Total</Text>
                    <Text style={styles.footerTotalAmount}>R{checkoutData.total.toFixed(2)}</Text>
                </View>
                <TouchableOpacity
                    style={[styles.placeOrderButton, isProcessing && styles.placeOrderButtonDisabled]}
                    onPress={handlePlaceOrder}
                    disabled={isProcessing}
                >
                    {isProcessing ? (
                        <Text style={styles.placeOrderButtonText}>Processing...</Text>
                    ) : (
                        <>
                            <MaterialIcons name="shopping-cart" size={20} color="white" />
                            <Text style={styles.placeOrderButtonText}>Place Order</Text>
                        </>
                    )}
                </TouchableOpacity>
            </View>

            {/* PayPal Processing Modal */}
            {showPayPalModal && (
                <PaymentProcessingModal
                    visible={showPayPalModal}
                    onClose={() => setShowPayPalModal(false)}
                    paymentMethod="PayPal"
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#221910',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingTop: 8,
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255, 255, 255, 0.1)',
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        color: 'white',
        fontSize: 18,
        fontWeight: '700',
    },
    headerRight: {
        width: 40,
    },
    content: {
        flex: 1,
        padding: 16,
    },
    section: {
        backgroundColor: '#2a2016',
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
    },
    sectionTitle: {
        color: 'white',
        fontSize: 18,
        fontWeight: '700',
        marginBottom: 16,
    },
    orderItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    itemName: {
        color: '#9ca3af',
        fontSize: 14,
        flex: 1,
    },
    itemPrice: {
        color: 'white',
        fontSize: 14,
        fontWeight: '600',
    },
    divider: {
        height: 1,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        marginVertical: 12,
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    totalLabel: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
    },
    totalAmount: {
        color: '#ec7f13',
        fontSize: 18,
        fontWeight: '700',
    },
    paymentOption: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#1f1f1f',
        borderRadius: 8,
        padding: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: 'transparent',
    },
    paymentOptionSelected: {
        borderColor: '#ec7f13',
        backgroundColor: 'rgba(236, 127, 19, 0.1)',
    },
    paymentOptionContent: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    paymentTextContainer: {
        marginLeft: 12,
        flex: 1,
    },
    paymentOptionTitle: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 2,
    },
    paymentOptionDescription: {
        color: '#9ca3af',
        fontSize: 12,
    },
    addressContainer: {
        flexDirection: 'row',
        alignItems: 'flex-start',
    },
    addressText: {
        color: '#9ca3af',
        fontSize: 14,
        marginLeft: 8,
        flex: 1,
        lineHeight: 20,
    },
    termsContainer: {
        padding: 16,
        backgroundColor: '#2a2016',
        borderRadius: 12,
        marginTop: 8,
    },
    termsText: {
        color: '#9ca3af',
        fontSize: 12,
        textAlign: 'center',
        lineHeight: 18,
    },
    footer: {
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255, 255, 255, 0.1)',
        backgroundColor: '#221910',
    },
    footerTotal: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    footerTotalLabel: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
    },
    footerTotalAmount: {
        color: '#ec7f13',
        fontSize: 24,
        fontWeight: '700',
    },
    placeOrderButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        backgroundColor: '#ec7f13',
        borderRadius: 12,
        paddingVertical: 16,
    },
    placeOrderButtonDisabled: {
        opacity: 0.6,
    },
    placeOrderButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '700',
    },
});