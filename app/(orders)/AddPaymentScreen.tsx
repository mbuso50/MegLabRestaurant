// app/(orders)/AddPaymentScreen.tsx - COMPLETE FIXED VERSION
import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    SafeAreaView,
    StatusBar,
    TextInput,
    Alert,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';

interface PaymentFormData {
    cardNumber: string;
    cardHolder: string;
    expiryDate: string;
    cvv: string;
    isDefault: boolean;
}

type CardType = 'visa' | 'mastercard' | 'amex' | 'discover' | null;

export default function AddPaymentScreen() {
    const router = useRouter();
    const params = useLocalSearchParams();

    const [formData, setFormData] = useState<PaymentFormData>({
        cardNumber: '',
        cardHolder: '',
        expiryDate: '',
        cvv: '',
        isDefault: false,
    });

    const [loading, setLoading] = useState(false);
    const [cardType, setCardType] = useState<CardType>(null);

    const handleBack = () => {
        router.back();
    };

    const handleInputChange = (field: keyof PaymentFormData, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));

        // Detect card type
        if (field === 'cardNumber') {
            const cleaned = value.replace(/\s/g, '');
            if (cleaned.startsWith('4')) {
                setCardType('visa');
            } else if (cleaned.startsWith('5')) {
                setCardType('mastercard');
            } else if (cleaned.startsWith('3')) {
                setCardType('amex');
            } else if (cleaned.startsWith('6')) {
                setCardType('discover');
            } else {
                setCardType(null);
            }
        }
    };

    const formatCardNumber = (text: string) => {
        const cleaned = text.replace(/\D/g, '');
        const groups = cleaned.match(/.{1,4}/g);
        return groups ? groups.join(' ') : '';
    };

    const formatExpiryDate = (text: string) => {
        const cleaned = text.replace(/\D/g, '');
        if (cleaned.length >= 2) {
            return `${cleaned.slice(0, 2)}/${cleaned.slice(2, 4)}`;
        }
        return cleaned;
    };

    const handleSave = async () => {
        setLoading(true);

        // Validation
        if (!formData.cardNumber || formData.cardNumber.replace(/\s/g, '').length !== 16) {
            Alert.alert('Error', 'Please enter a valid 16-digit card number');
            setLoading(false);
            return;
        }

        if (!formData.cardHolder) {
            Alert.alert('Error', 'Please enter card holder name');
            setLoading(false);
            return;
        }

        if (!formData.expiryDate || formData.expiryDate.length !== 5) {
            Alert.alert('Error', 'Please enter a valid expiry date (MM/YY)');
            setLoading(false);
            return;
        }

        if (!formData.cvv || formData.cvv.length < 3) {
            Alert.alert('Error', 'Please enter a valid CVV');
            setLoading(false);
            return;
        }

        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1500));

        console.log('Payment method saved:', {
            ...formData,
            cardNumber: '•••• •••• •••• ' + formData.cardNumber.slice(-4),
        });

        // Check if we came from checkout
        const returnToCheckout = params.returnToCheckout as string;
        if (returnToCheckout === 'true') {
            const checkoutData = params.checkoutData ? JSON.parse(params.checkoutData as string) : {};
            router.replace({
                pathname: '/(orders)/PlacingOrderScreen',
                params: {
                    ...checkoutData,
                    paymentMethod: 'Credit Card',
                    transactionId: `TXN_${Date.now()}`,
                }
            });
        } else {
            Alert.alert(
                'Success',
                'Payment method added successfully!',
                [{ text: 'OK', onPress: () => router.back() }]
            );
        }

        setLoading(false);
    };

    const handleApplePay = () => {
        Alert.alert('Apple Pay', 'Apple Pay setup would be implemented here');
    };

    const getCardIcon = () => {
        switch (cardType) {
            case 'visa': return 'credit-card';
            case 'mastercard': return 'credit-card';
            case 'amex': return 'credit-card';
            case 'discover': return 'credit-card';
            default: return 'credit-card';
        }
    };

    const getCardIconName = (): any => {
        return getCardIcon(); // TypeScript will infer this as valid icon name
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#221910" />

            {/* Top App Bar */}
            <View style={styles.topAppBar}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={handleBack}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                    <MaterialIcons name="arrow-back-ios-new" size={24} color="white" />
                </TouchableOpacity>

                <Text style={styles.appBarTitle}>Add Payment Method</Text>

                <View style={styles.appBarSpacer} />
            </View>

            <ScrollView
                style={styles.scrollView}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {/* Card Preview */}
                <View style={styles.cardPreview}>
                    <View style={styles.cardContent}>
                        <View style={styles.cardHeader}>
                            <Text style={styles.cardType}>
                                {cardType ? cardType.charAt(0).toUpperCase() + cardType.slice(1) : 'Credit Card'}
                            </Text>
                            {cardType && (
                                <View style={styles.cardTypeBadge}>
                                    <MaterialIcons name={getCardIconName()} size={24} color="white" />
                                </View>
                            )}
                        </View>
                        <Text style={styles.cardNumber}>
                            {formData.cardNumber || '•••• •••• •••• ••••'}
                        </Text>
                        <View style={styles.cardFooter}>
                            <View>
                                <Text style={styles.cardLabel}>Card Holder</Text>
                                <Text style={styles.cardValue}>
                                    {formData.cardHolder || 'YOUR NAME'}
                                </Text>
                            </View>
                            <View>
                                <Text style={styles.cardLabel}>Expires</Text>
                                <Text style={styles.cardValue}>
                                    {formData.expiryDate || 'MM/YY'}
                                </Text>
                            </View>
                        </View>
                    </View>
                </View>

                {/* Card Form */}
                <View style={styles.section}>
                    <View style={styles.inputContainer}>
                        <Text style={styles.inputLabel}>Card Number *</Text>
                        <View style={styles.inputWrapper}>
                            <MaterialIcons
                                name="credit-card"
                                size={20}
                                color={formData.cardNumber ? '#ec7f13' : '#9ca3af'}
                                style={styles.inputIcon}
                            />
                            <TextInput
                                style={styles.textInput}
                                placeholder="4242 4242 4242 4242"
                                placeholderTextColor="#6b7280"
                                value={formatCardNumber(formData.cardNumber)}
                                onChangeText={(text) => handleInputChange('cardNumber', text.replace(/\s/g, ''))}
                                keyboardType="number-pad"
                                maxLength={19}
                            />
                        </View>
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.inputLabel}>Card Holder Name *</Text>
                        <View style={styles.inputWrapper}>
                            <MaterialIcons
                                name="badge"
                                size={20}
                                color={formData.cardHolder ? '#ec7f13' : '#9ca3af'}
                                style={styles.inputIcon}
                            />
                            <TextInput
                                style={styles.textInput}
                                placeholder="John Doe"
                                placeholderTextColor="#6b7280"
                                value={formData.cardHolder}
                                onChangeText={(text) => handleInputChange('cardHolder', text)}
                                autoCapitalize="words"
                            />
                        </View>
                    </View>

                    <View style={styles.inputRow}>
                        <View style={[styles.inputContainer, { flex: 1 }]}>
                            <Text style={styles.inputLabel}>Expiry Date *</Text>
                            <View style={styles.inputWrapper}>
                                <MaterialIcons
                                    name="calendar-today"
                                    size={20}
                                    color={formData.expiryDate ? '#ec7f13' : '#9ca3af'}
                                    style={styles.inputIcon}
                                />
                                <TextInput
                                    style={styles.textInput}
                                    placeholder="MM/YY"
                                    placeholderTextColor="#6b7280"
                                    value={formatExpiryDate(formData.expiryDate)}
                                    onChangeText={(text) => handleInputChange('expiryDate', text)}
                                    keyboardType="number-pad"
                                    maxLength={5}
                                />
                            </View>
                        </View>

                        <View style={{ width: 12 }} />

                        <View style={[styles.inputContainer, { flex: 1 }]}>
                            <Text style={styles.inputLabel}>CVV *</Text>
                            <View style={styles.inputWrapper}>
                                <MaterialIcons
                                    name="lock"
                                    size={20}
                                    color={formData.cvv ? '#ec7f13' : '#9ca3af'}
                                    style={styles.inputIcon}
                                />
                                <TextInput
                                    style={styles.textInput}
                                    placeholder="123"
                                    placeholderTextColor="#6b7280"
                                    value={formData.cvv}
                                    onChangeText={(text) => handleInputChange('cvv', text)}
                                    keyboardType="number-pad"
                                    maxLength={4}
                                    secureTextEntry
                                />
                            </View>
                        </View>
                    </View>

                    <View style={styles.defaultContainer}>
                        <Text style={styles.defaultText}>Set as default payment method</Text>
                        <TouchableOpacity
                            style={[
                                styles.defaultToggle,
                                formData.isDefault && styles.defaultToggleActive,
                            ]}
                            onPress={() => setFormData(prev => ({ ...prev, isDefault: !prev.isDefault }))}
                        >
                            <View
                                style={[
                                    styles.defaultToggleCircle,
                                    formData.isDefault && styles.defaultToggleCircleActive,
                                ]}
                            />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Security Info */}
                <View style={styles.securityContainer}>
                    <MaterialIcons name="lock" size={32} color="#9ca3af" />
                    <Text style={styles.securityText}>
                        Your payment information is securely encrypted and stored according to PCI-DSS standards.
                    </Text>
                </View>

                {/* Bottom spacer */}
                <View style={styles.bottomSpacer} />
            </ScrollView>

            {/* Footer Actions */}
            <View style={styles.footer}>
                <TouchableOpacity
                    style={[styles.saveButton, loading && styles.saveButtonDisabled]}
                    onPress={handleSave}
                    disabled={loading}
                >
                    {loading ? (
                        <Text style={styles.saveButtonText}>Adding...</Text>
                    ) : (
                        <>
                            <MaterialIcons name="add-card" size={20} color="white" />
                            <Text style={styles.saveButtonText}>Add Card</Text>
                        </>
                    )}
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.applePayButton}
                    onPress={handleApplePay}
                >
                    <MaterialIcons name="apple" size={20} color="white" />
                    <Text style={styles.applePayText}>Set up Apple Pay</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#221910',
    },
    topAppBar: {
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
    appBarTitle: {
        color: 'white',
        fontSize: 18,
        fontWeight: '700',
        flex: 1,
        textAlign: 'center',
    },
    appBarSpacer: {
        width: 40,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: 16,
        paddingTop: 16,
        paddingBottom: 160,
    },
    cardPreview: {
        backgroundColor: '#2C241B',
        borderRadius: 16,
        padding: 20,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    cardContent: {
        gap: 16,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    cardType: {
        color: 'white',
        fontSize: 18,
        fontWeight: '700',
    },
    cardTypeBadge: {
        backgroundColor: 'rgba(236, 127, 19, 0.2)',
        borderRadius: 8,
        padding: 8,
    },
    cardNumber: {
        color: 'white',
        fontSize: 24,
        fontWeight: '600',
        letterSpacing: 1,
        fontFamily: 'monospace',
    },
    cardFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    cardLabel: {
        color: '#9ca3af',
        fontSize: 12,
        fontWeight: '600',
        textTransform: 'uppercase',
        marginBottom: 4,
    },
    cardValue: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
    },
    section: {
        marginBottom: 24,
    },
    inputContainer: {
        marginBottom: 16,
    },
    inputRow: {
        flexDirection: 'row',
        marginBottom: 24,
    },
    inputLabel: {
        color: 'white',
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 8,
        marginLeft: 4,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#2C241B',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
        height: 56,
    },
    inputIcon: {
        marginLeft: 16,
        marginRight: 12,
    },
    textInput: {
        flex: 1,
        color: 'white',
        fontSize: 16,
        height: '100%',
        paddingRight: 16,
    },
    defaultContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 16,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255, 255, 255, 0.1)',
    },
    defaultText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
    },
    defaultToggle: {
        width: 52,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#4b5563',
        padding: 2,
    },
    defaultToggleActive: {
        backgroundColor: '#ec7f13',
    },
    defaultToggleCircle: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: 'white',
        transform: [{ translateX: 0 }],
    },
    defaultToggleCircleActive: {
        transform: [{ translateX: 20 }],
    },
    securityContainer: {
        alignItems: 'center',
        padding: 20,
        backgroundColor: '#2C241B',
        borderRadius: 12,
        gap: 12,
    },
    securityText: {
        color: '#9ca3af',
        fontSize: 12,
        textAlign: 'center',
        maxWidth: 280,
    },
    bottomSpacer: {
        height: 32,
    },
    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: 16,
        backgroundColor: '#221910',
        borderTopWidth: 1,
        borderTopColor: 'rgba(255, 255, 255, 0.1)',
        gap: 12,
    },
    saveButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        backgroundColor: '#ec7f13',
        borderRadius: 12,
        height: 56,
        shadowColor: '#ec7f13',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.2,
        shadowRadius: 16,
        elevation: 8,
    },
    saveButtonDisabled: {
        opacity: 0.7,
    },
    saveButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '700',
    },
    applePayButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        backgroundColor: 'black',
        borderRadius: 12,
        height: 56,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    applePayText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '700',
    },
});