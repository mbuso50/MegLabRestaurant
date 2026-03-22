import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    SafeAreaView,
    StatusBar,
    Image,
    TextInput,
    Alert,
    ActivityIndicator,
    Animated,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

type CheckoutStep = 'review' | 'payment' | 'confirmation';

interface OrderItemType {
    id: string;
    name: string;
    quantity: number;
    price: number;
    image?: string;
    specialInstructions?: string;
}

interface PaymentFormData {
    cardNumber: string;
    cardHolder: string;
    expiryDate: string;
    cvv: string;
    isDefault: boolean;
}

type CardType = 'visa' | 'mastercard' | 'amex' | 'discover' | null;

const ORDER_STEPS = [
    { id: 'review', label: 'Review Order', icon: 'shopping-cart' },
    { id: 'payment', label: 'Payment', icon: 'payment' },
    { id: 'confirmation', label: 'Confirmation', icon: 'check-circle' },
];

export default function PlacingOrderScreen() {
    const router = useRouter();

    const [currentStep, setCurrentStep] = useState<CheckoutStep>('review');
    const [loading, setLoading] = useState(false);
    const [timeRemaining, setTimeRemaining] = useState(25);

    // Payment form state
    const [paymentForm, setPaymentForm] = useState<PaymentFormData>({
        cardNumber: '',
        cardHolder: '',
        expiryDate: '',
        cvv: '',
        isDefault: false,
    });
    const [cardType, setCardType] = useState<CardType>(null);

    // Order data
    const [orderData] = useState({
        items: [
            {
                id: '1',
                name: 'Spicy Miso Ramen',
                quantity: 1,
                price: 14.00,
                image: 'https://via.placeholder.com/150',
                specialInstructions: 'Extra Spicy, No Green Onions'
            },
            {
                id: '2',
                name: 'Gyoza (6pc)',
                quantity: 1,
                price: 6.50,
                image: 'https://via.placeholder.com/150',
                specialInstructions: 'Steamed'
            },
            {
                id: '3',
                name: 'Green Tea',
                quantity: 2,
                price: 6.00,
                image: 'https://via.placeholder.com/150',
                specialInstructions: 'Hot'
            },
        ],
        subtotal: 32.50,
        tax: 2.60,
        deliveryFee: 1.99,
        total: 37.09,
        deliveryAddress: '123 Main Street, Apt 4B\nNew York, NY 10001',
        restaurantName: 'MegLab Ramen House',
        restaurantAddress: '456 Ramen Street, NYC 10002',
        estimatedDelivery: '7:45 PM',
    });

    const progressAnim = useState(new Animated.Value(0))[0];

    useEffect(() => {
        // Update progress based on current step
        let progress = 0;
        switch (currentStep) {
            case 'review': progress = 0; break;
            case 'payment': progress = 50; break;
            case 'confirmation': progress = 100; break;
        }

        Animated.timing(progressAnim, {
            toValue: progress,
            duration: 500,
            useNativeDriver: false,
        }).start();

        if (currentStep === 'confirmation') {
            // Simulate order progress
            const interval = setInterval(() => {
                setTimeRemaining(prev => {
                    if (prev <= 0) {
                        clearInterval(interval);
                        return 0;
                    }
                    return prev - 1;
                });
            }, 60000);

            return () => clearInterval(interval);
        }
    }, [currentStep]);

    const handleBack = () => {
        if (currentStep === 'payment') {
            setCurrentStep('review');
        } else if (currentStep === 'confirmation') {
            setCurrentStep('payment');
        } else {
            router.back();
        }
    };

    const handleContinue = () => {
        if (currentStep === 'review') {
            setCurrentStep('payment');
        } else if (currentStep === 'payment') {
            handleProcessPayment();
        }
    };

    const handleProcessPayment = async () => {
        setLoading(true);

        // Validate payment
        if (!paymentForm.cardNumber || paymentForm.cardNumber.replace(/\s/g, '').length !== 16) {
            Alert.alert('Error', 'Please enter a valid 16-digit card number');
            setLoading(false);
            return;
        }

        if (!paymentForm.cardHolder) {
            Alert.alert('Error', 'Please enter card holder name');
            setLoading(false);
            return;
        }

        if (!paymentForm.expiryDate || paymentForm.expiryDate.length !== 5) {
            Alert.alert('Error', 'Please enter a valid expiry date (MM/YY)');
            setLoading(false);
            return;
        }

        if (!paymentForm.cvv || paymentForm.cvv.length < 3) {
            Alert.alert('Error', 'Please enter a valid CVV');
            setLoading(false);
            return;
        }

        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1500));

        setCurrentStep('confirmation');
        setLoading(false);
    };

    const handlePaymentInputChange = (field: keyof PaymentFormData, value: string) => {
        setPaymentForm(prev => ({ ...prev, [field]: value }));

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

    const handleBackToHome = () => {
        // FIXED: Use proper route
        router.replace({ pathname: '/(user)/HomeScreen' });
    };

    const handleTrackOrder = () => {
        // FIXED: Use proper route
        router.push({ pathname: '/(orders)/TrackOrderScreen' });
    };

    const renderReviewStep = () => (
        <ScrollView style={styles.stepContent} showsVerticalScrollIndicator={false}>
            <View style={styles.restaurantInfo}>
                <MaterialIcons name="restaurant" size={24} color="#ec7f13" />
                <View style={styles.restaurantDetails}>
                    <Text style={styles.restaurantName}>{orderData.restaurantName}</Text>
                    <Text style={styles.restaurantAddress}>{orderData.restaurantAddress}</Text>
                </View>
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Order Items ({orderData.items.length})</Text>
                {orderData.items.map(item => (
                    <View key={item.id} style={styles.orderItem}>
                        <Image
                            source={{ uri: item.image || 'https://via.placeholder.com/150' }}
                            style={styles.itemImage}
                            resizeMode="cover"
                        />
                        <View style={styles.itemDetails}>
                            <Text style={styles.itemName}>{item.name}</Text>
                            {item.specialInstructions && (
                                <Text style={styles.specialInstructions}>{item.specialInstructions}</Text>
                            )}
                            <Text style={styles.itemQuantity}>×{item.quantity}</Text>
                        </View>
                        <Text style={styles.itemPrice}>${(item.price * item.quantity).toFixed(2)}</Text>
                    </View>
                ))}
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Order Summary</Text>
                <View style={styles.summaryGrid}>
                    <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>Subtotal</Text>
                        <Text style={styles.summaryValue}>${orderData.subtotal.toFixed(2)}</Text>
                    </View>
                    <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>Tax</Text>
                        <Text style={styles.summaryValue}>${orderData.tax.toFixed(2)}</Text>
                    </View>
                    <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>Delivery Fee</Text>
                        <Text style={styles.summaryValue}>${orderData.deliveryFee.toFixed(2)}</Text>
                    </View>
                    <View style={styles.divider} />
                    <View style={styles.summaryRow}>
                        <Text style={styles.totalLabel}>Total</Text>
                        <Text style={styles.totalValue}>${orderData.total.toFixed(2)}</Text>
                    </View>
                </View>
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Delivery Information</Text>
                <View style={styles.infoCard}>
                    <View style={styles.infoRow}>
                        <MaterialIcons name="location-on" size={20} color="#ec7f13" />
                        <View style={styles.infoContent}>
                            <Text style={styles.infoLabel}>Delivery Address</Text>
                            <Text style={styles.infoText}>{orderData.deliveryAddress}</Text>
                        </View>
                    </View>
                    <View style={styles.infoRow}>
                        <MaterialIcons name="schedule" size={20} color="#ec7f13" />
                        <View style={styles.infoContent}>
                            <Text style={styles.infoLabel}>Estimated Delivery</Text>
                            <Text style={styles.infoText}>{orderData.estimatedDelivery}</Text>
                        </View>
                    </View>
                </View>
            </View>
        </ScrollView>
    );

    const renderPaymentStep = () => (
        <ScrollView style={styles.stepContent} showsVerticalScrollIndicator={false}>
            {/* Card Preview */}
            <View style={styles.cardPreview}>
                <View style={styles.cardContent}>
                    <View style={styles.cardHeader}>
                        <Text style={styles.cardType}>
                            {cardType ? cardType.charAt(0).toUpperCase() + cardType.slice(1) : 'Credit Card'}
                        </Text>
                        {cardType && (
                            <View style={styles.cardTypeBadge}>
                                <MaterialIcons name="credit-card" size={24} color="white" />
                            </View>
                        )}
                    </View>
                    <Text style={styles.cardNumber}>
                        {paymentForm.cardNumber || '•••• •••• •••• ••••'}
                    </Text>
                    <View style={styles.cardFooter}>
                        <View>
                            <Text style={styles.cardLabel}>Card Holder</Text>
                            <Text style={styles.cardValue}>
                                {paymentForm.cardHolder || 'YOUR NAME'}
                            </Text>
                        </View>
                        <View>
                            <Text style={styles.cardLabel}>Expires</Text>
                            <Text style={styles.cardValue}>
                                {paymentForm.expiryDate || 'MM/YY'}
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
                            color={paymentForm.cardNumber ? '#ec7f13' : '#9ca3af'}
                            style={styles.inputIcon}
                        />
                        <TextInput
                            style={styles.textInput}
                            placeholder="4242 4242 4242 4242"
                            placeholderTextColor="#6b7280"
                            value={formatCardNumber(paymentForm.cardNumber)}
                            onChangeText={(text) => handlePaymentInputChange('cardNumber', text.replace(/\s/g, ''))}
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
                            color={paymentForm.cardHolder ? '#ec7f13' : '#9ca3af'}
                            style={styles.inputIcon}
                        />
                        <TextInput
                            style={styles.textInput}
                            placeholder="John Doe"
                            placeholderTextColor="#6b7280"
                            value={paymentForm.cardHolder}
                            onChangeText={(text) => handlePaymentInputChange('cardHolder', text)}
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
                                color={paymentForm.expiryDate ? '#ec7f13' : '#9ca3af'}
                                style={styles.inputIcon}
                            />
                            <TextInput
                                style={styles.textInput}
                                placeholder="MM/YY"
                                placeholderTextColor="#6b7280"
                                value={formatExpiryDate(paymentForm.expiryDate)}
                                onChangeText={(text) => handlePaymentInputChange('expiryDate', text)}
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
                                color={paymentForm.cvv ? '#ec7f13' : '#9ca3af'}
                                style={styles.inputIcon}
                            />
                            <TextInput
                                style={styles.textInput}
                                placeholder="123"
                                placeholderTextColor="#6b7280"
                                value={paymentForm.cvv}
                                onChangeText={(text) => handlePaymentInputChange('cvv', text)}
                                keyboardType="number-pad"
                                maxLength={4}
                                secureTextEntry
                            />
                        </View>
                    </View>
                </View>

                <View style={styles.defaultContainer}>
                    <Text style={styles.defaultText}>Save card for future payments</Text>
                    <TouchableOpacity
                        style={[
                            styles.defaultToggle,
                            paymentForm.isDefault && styles.defaultToggleActive,
                        ]}
                        onPress={() => setPaymentForm(prev => ({ ...prev, isDefault: !prev.isDefault }))}
                    >
                        <View
                            style={[
                                styles.defaultToggleCircle,
                                paymentForm.isDefault && styles.defaultToggleCircleActive,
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
        </ScrollView>
    );

    const renderConfirmationStep = () => (
        <ScrollView style={styles.stepContent} showsVerticalScrollIndicator={false}>
            <View style={styles.confirmationHeader}>
                <View style={styles.successIcon}>
                    <MaterialIcons name="check-circle" size={64} color="#10b981" />
                </View>
                <Text style={styles.confirmationTitle}>Order Placed Successfully!</Text>
                <Text style={styles.orderNumber}>Order #MLAB-789012</Text>
            </View>

            <View style={styles.etaContainer}>
                <View style={styles.etaHeader}>
                    <MaterialIcons name="access-time" size={20} color="#ec7f13" />
                    <Text style={styles.etaTitle}>Estimated Arrival</Text>
                </View>
                <Text style={styles.etaTime}>{timeRemaining} min</Text>
                <Text style={styles.etaText}>Your order is being prepared</Text>
            </View>

            <View style={styles.orderSummary}>
                <Text style={styles.summaryTitle}>Order Summary</Text>
                <View style={styles.summaryItems}>
                    {orderData.items.slice(0, 2).map(item => (
                        <Text key={item.id} style={styles.summaryItem}>
                            {item.name} ×{item.quantity}
                        </Text>
                    ))}
                    {orderData.items.length > 2 && (
                        <Text style={styles.moreItems}>+{orderData.items.length - 2} more items</Text>
                    )}
                </View>
                <Text style={styles.orderTotal}>Total: ${orderData.total.toFixed(2)}</Text>
            </View>

            <View style={styles.supportSection}>
                <Text style={styles.supportTitle}>Need help with your order?</Text>
                <Text style={styles.supportText}>
                    Our support team is here to help you with any questions or concerns.
                </Text>
                <TouchableOpacity style={styles.supportButton}>
                    <MaterialIcons name="support-agent" size={20} color="#ec7f13" />
                    <Text style={styles.supportButtonText}>Contact Support</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );

    const renderStepContent = () => {
        switch (currentStep) {
            case 'review': return renderReviewStep();
            case 'payment': return renderPaymentStep();
            case 'confirmation': return renderConfirmationStep();
            default: return null;
        }
    };

    const getStepButtonText = () => {
        switch (currentStep) {
            case 'review': return 'Continue to Payment';
            case 'payment': return loading ? 'Processing...' : 'Complete Payment';
            case 'confirmation': return 'Track Order';
            default: return 'Continue';
        }
    };

    const handleButtonPress = () => {
        if (currentStep === 'confirmation') {
            handleTrackOrder();
        } else {
            handleContinue();
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#221910" />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={handleBack}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                    <MaterialIcons name="arrow-back" size={24} color="white" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>
                    {currentStep === 'review' ? 'Review Order' :
                        currentStep === 'payment' ? 'Payment' : 'Order Confirmed'}
                </Text>
                <View style={styles.headerSpacer} />
            </View>

            {/* Progress Steps */}
            <View style={styles.progressContainer}>
                <View style={styles.stepsContainer}>
                    {ORDER_STEPS.map((step, index) => (
                        <View key={step.id} style={styles.stepContainer}>
                            <View style={[
                                styles.stepCircle,
                                (index <= ORDER_STEPS.findIndex(s => s.id === currentStep)) && styles.stepCircleActive
                            ]}>
                                <MaterialIcons
                                    name={step.icon as any}
                                    size={16}
                                    color={index <= ORDER_STEPS.findIndex(s => s.id === currentStep) ? 'white' : '#6b7280'}
                                />
                            </View>
                            <Text style={[
                                styles.stepLabel,
                                (index <= ORDER_STEPS.findIndex(s => s.id === currentStep)) && styles.stepLabelActive
                            ]}>
                                {step.label}
                            </Text>
                        </View>
                    ))}
                </View>

                {/* Progress Bar */}
                <View style={styles.progressBarContainer}>
                    <View style={styles.progressBarBackground}>
                        <Animated.View
                            style={[
                                styles.progressBarFill,
                                {
                                    width: progressAnim.interpolate({
                                        inputRange: [0, 100],
                                        outputRange: ['0%', '100%'],
                                    })
                                }
                            ]}
                        />
                    </View>
                </View>
            </View>

            {/* Step Content */}
            {renderStepContent()}

            {/* Bottom Action Buttons */}
            <LinearGradient
                colors={['transparent', 'rgba(34, 25, 16, 0.9)', '#221910']}
                style={styles.actionButtonsContainer}
            >
                <View style={styles.actionButtons}>
                    {currentStep === 'confirmation' && (
                        <TouchableOpacity
                            style={[styles.actionButton, styles.secondaryButton]}
                            onPress={handleBackToHome}
                        >
                            <MaterialIcons name="home" size={20} color="#ec7f13" />
                            <Text style={styles.secondaryButtonText}>Back to Home</Text>
                        </TouchableOpacity>
                    )}

                    <TouchableOpacity
                        style={[styles.actionButton, styles.primaryButton, loading && styles.buttonDisabled]}
                        onPress={handleButtonPress}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator size="small" color="white" />
                        ) : (
                            <>
                                <MaterialIcons
                                    name={currentStep === 'confirmation' ? 'gps-fixed' : 'arrow-forward'}
                                    size={20}
                                    color="white"
                                />
                                <Text style={styles.primaryButtonText}>{getStepButtonText()}</Text>
                            </>
                        )}
                    </TouchableOpacity>
                </View>
            </LinearGradient>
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
        flex: 1,
        textAlign: 'center',
    },
    headerSpacer: {
        width: 40,
    },
    progressContainer: {
        paddingHorizontal: 16,
        paddingVertical: 20,
        backgroundColor: '#2a2016',
    },
    stepsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    stepContainer: {
        alignItems: 'center',
        flex: 1,
    },
    stepCircle: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#393028',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    stepCircleActive: {
        backgroundColor: '#ec7f13',
    },
    stepLabel: {
        color: '#6b7280',
        fontSize: 12,
        fontWeight: '500',
        textAlign: 'center',
    },
    stepLabelActive: {
        color: 'white',
        fontWeight: '600',
    },
    progressBarContainer: {
        marginTop: 8,
    },
    progressBarBackground: {
        height: 4,
        backgroundColor: '#393028',
        borderRadius: 2,
        overflow: 'hidden',
    },
    progressBarFill: {
        height: '100%',
        backgroundColor: '#ec7f13',
        borderRadius: 2,
    },
    stepContent: {
        flex: 1,
        paddingHorizontal: 16,
        paddingTop: 16,
    },
    restaurantInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        backgroundColor: '#2a2016',
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
    },
    restaurantDetails: {
        flex: 1,
    },
    restaurantName: {
        color: 'white',
        fontSize: 16,
        fontWeight: '700',
        marginBottom: 4,
    },
    restaurantAddress: {
        color: '#9ca3af',
        fontSize: 12,
    },
    section: {
        marginBottom: 20,
    },
    sectionTitle: {
        color: 'white',
        fontSize: 18,
        fontWeight: '700',
        marginBottom: 12,
    },
    orderItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255, 255, 255, 0.1)',
    },
    itemImage: {
        width: 60,
        height: 60,
        borderRadius: 8,
    },
    itemDetails: {
        flex: 1,
    },
    itemName: {
        color: 'white',
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 4,
    },
    specialInstructions: {
        color: '#ec7f13',
        fontSize: 12,
        fontStyle: 'italic',
        marginBottom: 4,
    },
    itemQuantity: {
        color: '#ec7f13',
        fontSize: 12,
        fontWeight: '600',
    },
    itemPrice: {
        color: 'white',
        fontSize: 14,
        fontWeight: '700',
    },
    summaryGrid: {
        backgroundColor: '#2a2016',
        borderRadius: 12,
        padding: 16,
    },
    summaryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    summaryLabel: {
        color: '#9ca3af',
        fontSize: 14,
    },
    summaryValue: {
        color: 'white',
        fontSize: 14,
        fontWeight: '500',
    },
    divider: {
        height: 1,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        marginVertical: 12,
    },
    totalLabel: {
        color: 'white',
        fontSize: 16,
        fontWeight: '700',
    },
    totalValue: {
        color: '#ec7f13',
        fontSize: 18,
        fontWeight: '700',
    },
    infoCard: {
        backgroundColor: '#2a2016',
        borderRadius: 12,
        padding: 16,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 12,
        marginBottom: 16,
    },
    infoContent: {
        flex: 1,
    },
    infoLabel: {
        color: '#9ca3af',
        fontSize: 12,
        fontWeight: '500',
        marginBottom: 4,
        textTransform: 'uppercase',
    },
    infoText: {
        color: 'white',
        fontSize: 14,
        lineHeight: 20,
    },
    // Payment Styles
    cardPreview: {
        backgroundColor: '#2a2016',
        borderRadius: 16,
        padding: 20,
        marginBottom: 20,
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
        fontSize: 22,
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
        fontSize: 14,
        fontWeight: '600',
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
        backgroundColor: '#2a2016',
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
        backgroundColor: '#2a2016',
        borderRadius: 12,
        gap: 12,
    },
    securityText: {
        color: '#9ca3af',
        fontSize: 12,
        textAlign: 'center',
        maxWidth: 280,
    },
    // Confirmation Styles
    confirmationHeader: {
        alignItems: 'center',
        paddingVertical: 30,
    },
    successIcon: {
        marginBottom: 16,
    },
    confirmationTitle: {
        color: 'white',
        fontSize: 24,
        fontWeight: '700',
        marginBottom: 8,
        textAlign: 'center',
    },
    orderNumber: {
        color: '#ec7f13',
        fontSize: 16,
        fontWeight: '600',
    },
    etaContainer: {
        backgroundColor: '#2a2016',
        borderRadius: 16,
        padding: 20,
        alignItems: 'center',
        marginBottom: 20,
    },
    etaHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 12,
    },
    etaTitle: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
    },
    etaTime: {
        color: '#ec7f13',
        fontSize: 36,
        fontWeight: '700',
        marginBottom: 4,
    },
    etaText: {
        color: '#9ca3af',
        fontSize: 14,
    },
    orderSummary: {
        backgroundColor: '#2a2016',
        borderRadius: 16,
        padding: 20,
        marginBottom: 20,
    },
    summaryTitle: {
        color: 'white',
        fontSize: 18,
        fontWeight: '700',
        marginBottom: 12,
    },
    summaryItems: {
        gap: 8,
        marginBottom: 16,
    },
    summaryItem: {
        color: '#9ca3af',
        fontSize: 14,
    },
    moreItems: {
        color: '#ec7f13',
        fontSize: 14,
        fontStyle: 'italic',
    },
    orderTotal: {
        color: 'white',
        fontSize: 18,
        fontWeight: '700',
        borderTopWidth: 1,
        borderTopColor: 'rgba(255, 255, 255, 0.1)',
        paddingTop: 12,
        textAlign: 'right',
    },
    supportSection: {
        backgroundColor: '#2a2016',
        borderRadius: 16,
        padding: 20,
        alignItems: 'center',
    },
    supportTitle: {
        color: 'white',
        fontSize: 16,
        fontWeight: '700',
        marginBottom: 8,
        textAlign: 'center',
    },
    supportText: {
        color: '#9ca3af',
        fontSize: 14,
        textAlign: 'center',
        lineHeight: 20,
        marginBottom: 16,
    },
    supportButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: 'rgba(236, 127, 19, 0.1)',
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 12,
    },
    supportButtonText: {
        color: '#ec7f13',
        fontSize: 14,
        fontWeight: '600',
    },
    actionButtonsContainer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        paddingHorizontal: 16,
        paddingBottom: 24,
        paddingTop: 20,
    },
    actionButtons: {
        flexDirection: 'row',
        gap: 12,
    },
    actionButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 16,
        borderRadius: 12,
    },
    primaryButton: {
        backgroundColor: '#ec7f13',
    },
    secondaryButton: {
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
        borderColor: 'rgba(236, 127, 19, 0.3)',
    },
    buttonDisabled: {
        opacity: 0.7,
    },
    primaryButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '700',
    },
    secondaryButtonText: {
        color: '#ec7f13',
        fontSize: 16,
        fontWeight: '700',
    },
});