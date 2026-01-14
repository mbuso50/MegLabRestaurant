import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    StatusBar,
    Animated,
    Image,
    TouchableOpacity,
    ScrollView,
    Dimensions,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface OrderItem {
    id: string;
    name: string;
    quantity: number;
    price: number;
    image?: string;
    specialInstructions?: string;
}

interface OrderDetails {
    orderId: string;
    items: OrderItem[];
    subtotal: number;
    tax: number;
    deliveryFee: number;
    total: number;
    deliveryAddress: string;
    paymentMethod: string;
    estimatedDeliveryTime: string;
    restaurantName: string;
    restaurantAddress: string;
}

// Mock order data
const mockOrderDetails: OrderDetails = {
    orderId: '#MLAB-789012',
    items: [
        {
            id: '1',
            name: 'Spicy Miso Ramen',
            quantity: 1,
            price: 14.00,
            image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDcyA0X5UY--bHcq3QxgKuw5z3RSUHwuNEgkgdSlpxZ_2FcK-9I5FZ3iUzzE9tvPSEVkj5Vuez-UdFIwQLcntMcVO903B_aUZ1-36sMxxidHWw8gLd0mf-3SfUrG6Yj3lHVAYQkueYJmirBy2H9rWV__3CDcGJwQW_mD5Si-feJWFf0n1eGoNG-MsRl1eSlLXrE9OeAPKdmYHckqguL_trZor8t48sOO_gNSbC7vUOfA4NXIO1uW_-bW6NpcHjWoAM71288XYOUbr2r',
            specialInstructions: 'Extra Spicy, No Green Onions'
        },
        {
            id: '2',
            name: 'Gyoza (6pc)',
            quantity: 1,
            price: 6.50,
            image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBfHYJeg3-rp5QcOuigBtMYyHpIzLjXDHw8m5uvMJFJHD3z4CmQxn3bB8V0Hmck4sN1mFfdy08Td5_xra0buoL4PnjuWLzpnTxE0VUrYaTYF0S2_DOyIykqpRYTI8AeNcePsOkKTZjvz1vmu3qu_N-s9w5VLRM0U0Wy3Am6sEBn0BfqjGCLzsvRoYORaO_V8rSXX9XFccc-yoBG1R5ooFNvuhnmj1CAux2-EGV-El1zCOtaKboCzJJhczJRf6q7vQ5LT9crxItnH7r3',
            specialInstructions: 'Steamed'
        },
        {
            id: '3',
            name: 'Green Tea',
            quantity: 2,
            price: 6.00,
            image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCIghe2yh2yI4GoAhsGgWMWgDjAvj6ewt8aBBfw5bSVVI0JofP5s9NePqTXskwHASW_P-x5KJb5piVMPjBPq9R8IwQVSAN5spP_xoAH21uDEbuKAfPAm-_2A1N-iEF6qe_Kf6vTjSIwRLPuZI5jYkGVBaLfoEyup-sKyNvqrLEaQjzzIve3iEsRRwZG0TRONzkf48lJXqZFICq6Kiqb6VitKwEYHntmtUcAIJmy9PuOiLzhN_w7isuj7LzU8iEexJzuaoDIp7RAeZBP',
            specialInstructions: 'Hot'
        },
    ],
    subtotal: 32.50,
    tax: 2.60,
    deliveryFee: 1.99,
    total: 37.09,
    deliveryAddress: '123 Main Street, Apt 4B\nNew York, NY 10001',
    paymentMethod: 'Visa ending in 4242',
    estimatedDeliveryTime: '7:45 PM',
    restaurantName: 'MegLab Ramen House',
    restaurantAddress: '456 Ramen Street, NYC 10002',
};

// Order progress steps
const ORDER_STEPS = [
    { id: 'order_received', label: 'Order Placed', icon: 'check-circle', time: '7:10 PM' },
    { id: 'preparing', label: 'Preparing Your Order', icon: 'restaurant', time: '7:15 PM' },
    { id: 'ready', label: 'Ready for Pickup', icon: 'local-shipping', time: '7:30 PM' },
    { id: 'on_the_way', label: 'On The Way', icon: 'delivery-dining', time: '7:35 PM' },
    { id: 'delivered', label: 'Delivered', icon: 'home', time: 'Estimated 7:45 PM' },
];

export default function PlacingOrderScreen() {
    const router = useRouter();
    const params = useLocalSearchParams();

    const [orderDetails, setOrderDetails] = useState<OrderDetails>(mockOrderDetails);
    const [currentStep, setCurrentStep] = useState(0);
    const [progress, setProgress] = useState(0);
    const [timeRemaining, setTimeRemaining] = useState(25); // minutes
    const [isOrderConfirmed, setIsOrderConfirmed] = useState(false);
    const [isPreparing, setIsPreparing] = useState(false);
    const [isReady, setIsReady] = useState(false);
    const [isOnTheWay, setIsOnTheWay] = useState(false);

    const progressAnim = useState(new Animated.Value(0))[0];
    const fadeAnim = useState(new Animated.Value(0))[0];

    useEffect(() => {
        // Simulate order progress
        const orderProgress = async () => {
            // Initial fade in
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 500,
                useNativeDriver: true,
            }).start();

            // Simulate order confirmation
            await new Promise(resolve => setTimeout(resolve, 2000));
            setIsOrderConfirmed(true);
            setCurrentStep(1);
            setProgress(20);

            // Simulate preparing order
            await new Promise(resolve => setTimeout(resolve, 3000));
            setIsPreparing(true);
            setCurrentStep(2);
            setProgress(40);
            updateTimeRemaining(20);

            // Simulate order ready
            await new Promise(resolve => setTimeout(resolve, 4000));
            setIsReady(true);
            setCurrentStep(3);
            setProgress(60);
            updateTimeRemaining(15);

            // Simulate on the way
            await new Promise(resolve => setTimeout(resolve, 3000));
            setIsOnTheWay(true);
            setCurrentStep(4);
            setProgress(80);
            updateTimeRemaining(10);

            // Final step
            await new Promise(resolve => setTimeout(resolve, 2000));
            setCurrentStep(5);
            setProgress(100);
            updateTimeRemaining(0);
        };

        orderProgress();

        // Update progress animation
        Animated.timing(progressAnim, {
            toValue: progress,
            duration: 1000,
            useNativeDriver: false,
        }).start();

    }, [progress]);

    const updateTimeRemaining = (minutes: number) => {
        setTimeRemaining(minutes);
    };

    const handleBackToHome = () => {
        router.replace('/(user)/HomeScreen');
    };

    const handleTrackOrder = () => {
        // Navigate to live tracking screen
        router.push('/(orders)/TrackOrderScreen');
    };

    const handleContactSupport = () => {
        // Open contact support
        console.log('Contact support pressed');
        // router.push('/(shared)/ContactSupportScreen');
    };

    const handleViewOrderDetails = () => {
        // Show detailed order info
        console.log('View order details');
        // router.push(`/(user)/OrderDetailsScreen?id=${orderDetails.orderId}`);
    };

    const renderOrderItem = (item: OrderItem) => (
        <View key={item.id} style={styles.orderItem}>
            <View style={styles.itemImageContainer}>
                {item.image ? (
                    <Image source={{ uri: item.image }} style={styles.itemImage} resizeMode="cover" />
                ) : (
                    <View style={styles.itemImagePlaceholder}>
                        <MaterialIcons name="fastfood" size={24} color="#6b7280" />
                    </View>
                )}
                <View style={styles.quantityBadge}>
                    <Text style={styles.quantityBadgeText}>{item.quantity}</Text>
                </View>
            </View>

            <View style={styles.itemDetails}>
                <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
                {item.specialInstructions && (
                    <Text style={styles.specialInstructions} numberOfLines={1}>
                        {item.specialInstructions}
                    </Text>
                )}
                <Text style={styles.itemPrice}>${(item.price * item.quantity).toFixed(2)}</Text>
            </View>
        </View>
    );

    const renderProgressStep = (step: any, index: number) => {
        const isCompleted = index < currentStep;
        const isCurrent = index === currentStep - 1;
        const isUpcoming = index >= currentStep;

        return (
            <View key={step.id} style={styles.progressStep}>
                <View style={styles.stepIndicatorContainer}>
                    <View style={[
                        styles.stepIndicator,
                        isCompleted && styles.stepIndicatorCompleted,
                        isCurrent && styles.stepIndicatorCurrent,
                        isUpcoming && styles.stepIndicatorUpcoming,
                    ]}>
                        <MaterialIcons
                            name={step.icon as any}
                            size={16}
                            color={isCompleted || isCurrent ? 'white' : '#6b7280'}
                        />
                    </View>
                    {index < ORDER_STEPS.length - 1 && (
                        <View style={[
                            styles.stepConnector,
                            isCompleted && styles.stepConnectorCompleted,
                        ]} />
                    )}
                </View>

                <View style={styles.stepInfo}>
                    <Text style={[
                        styles.stepLabel,
                        (isCompleted || isCurrent) && styles.stepLabelActive,
                        isUpcoming && styles.stepLabelUpcoming,
                    ]}>
                        {step.label}
                    </Text>
                    <Text style={styles.stepTime}>{step.time}</Text>
                </View>
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#221910" />

            {/* Header */}
            <View style={styles.header}>
                <View style={styles.headerContent}>
                    <Text style={styles.headerTitle}>Order Placed!</Text>
                    <Text style={styles.orderId}>{orderDetails.orderId}</Text>
                </View>
            </View>

            <Animated.ScrollView
                style={[styles.scrollView, { opacity: fadeAnim }]}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {/* Progress Indicator */}
                <View style={styles.progressSection}>
                    <View style={styles.progressHeader}>
                        <Text style={styles.sectionTitle}>Order Status</Text>
                        <View style={styles.timeRemaining}>
                            <MaterialIcons name="access-time" size={16} color="#ec7f13" />
                            <Text style={styles.timeRemainingText}>
                                {timeRemaining > 0
                                    ? `${timeRemaining} min remaining`
                                    : 'Arriving soon'}
                            </Text>
                        </View>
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
                        <View style={styles.progressLabels}>
                            <Text style={styles.progressLabel}>Order Placed</Text>
                            <Text style={styles.progressLabel}>Delivered</Text>
                        </View>
                    </View>

                    {/* Progress Steps */}
                    <View style={styles.progressSteps}>
                        {ORDER_STEPS.map((step, index) => renderProgressStep(step, index))}
                    </View>
                </View>

                {/* Order Summary */}
                <View style={styles.summarySection}>
                    <View style={styles.summaryHeader}>
                        <Text style={styles.sectionTitle}>Order Summary</Text>
                        <TouchableOpacity onPress={handleViewOrderDetails}>
                            <Text style={styles.viewDetailsText}>View Details</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Restaurant Info */}
                    <View style={styles.restaurantInfo}>
                        <MaterialIcons name="restaurant" size={20} color="#ec7f13" />
                        <View style={styles.restaurantDetails}>
                            <Text style={styles.restaurantName}>{orderDetails.restaurantName}</Text>
                            <Text style={styles.restaurantAddress}>{orderDetails.restaurantAddress}</Text>
                        </View>
                    </View>

                    {/* Order Items */}
                    <View style={styles.orderItems}>
                        {orderDetails.items.map(renderOrderItem)}
                    </View>

                    {/* Order Totals */}
                    <View style={styles.totalsContainer}>
                        <View style={styles.totalRow}>
                            <Text style={styles.totalLabel}>Subtotal</Text>
                            <Text style={styles.totalValue}>${orderDetails.subtotal.toFixed(2)}</Text>
                        </View>
                        <View style={styles.totalRow}>
                            <Text style={styles.totalLabel}>Tax</Text>
                            <Text style={styles.totalValue}>${orderDetails.tax.toFixed(2)}</Text>
                        </View>
                        <View style={styles.totalRow}>
                            <Text style={styles.totalLabel}>Delivery Fee</Text>
                            <Text style={styles.totalValue}>${orderDetails.deliveryFee.toFixed(2)}</Text>
                        </View>
                        <View style={styles.divider} />
                        <View style={styles.totalRow}>
                            <Text style={styles.finalTotalLabel}>Total</Text>
                            <Text style={styles.finalTotalValue}>${orderDetails.total.toFixed(2)}</Text>
                        </View>
                    </View>
                </View>

                {/* Delivery & Payment Info */}
                <View style={styles.infoSection}>
                    <View style={styles.infoCard}>
                        <View style={styles.infoHeader}>
                            <MaterialIcons name="location-on" size={20} color="#ec7f13" />
                            <Text style={styles.infoTitle}>Delivery Address</Text>
                        </View>
                        <Text style={styles.infoText}>{orderDetails.deliveryAddress}</Text>
                    </View>

                    <View style={styles.infoCard}>
                        <View style={styles.infoHeader}>
                            <MaterialIcons name="payment" size={20} color="#ec7f13" />
                            <Text style={styles.infoTitle}>Payment Method</Text>
                        </View>
                        <Text style={styles.infoText}>{orderDetails.paymentMethod}</Text>
                    </View>
                </View>

                {/* Support Section */}
                <View style={styles.supportSection}>
                    <Text style={styles.supportTitle}>Need help with your order?</Text>
                    <Text style={styles.supportText}>
                        Our support team is here to help you with any questions or concerns.
                    </Text>
                    <TouchableOpacity style={styles.supportButton} onPress={handleContactSupport}>
                        <MaterialIcons name="support-agent" size={20} color="#ec7f13" />
                        <Text style={styles.supportButtonText}>Contact Support</Text>
                    </TouchableOpacity>
                </View>

                {/* Bottom spacer */}
                <View style={styles.bottomSpacer} />
            </Animated.ScrollView>

            {/* Sticky Action Buttons */}
            <LinearGradient
                colors={['transparent', 'rgba(34, 25, 16, 0.9)', '#221910']}
                style={styles.actionButtonsContainer}
            >
                <View style={styles.actionButtons}>
                    <TouchableOpacity
                        style={[styles.actionButton, styles.secondaryButton]}
                        onPress={handleBackToHome}
                    >
                        <MaterialIcons name="home" size={20} color="#ec7f13" />
                        <Text style={styles.secondaryButtonText}>Back to Home</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.actionButton, styles.primaryButton]}
                        onPress={handleTrackOrder}
                    >
                        <MaterialIcons name="gps-fixed" size={20} color="white" />
                        <Text style={styles.primaryButtonText}>Track Order</Text>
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
        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: 16,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255, 255, 255, 0.05)',
        backgroundColor: 'rgba(34, 25, 16, 0.95)',
    },
    headerContent: {
        alignItems: 'center',
    },
    headerTitle: {
        color: 'white',
        fontSize: 24,
        fontWeight: '700',
        marginBottom: 4,
    },
    orderId: {
        color: '#ec7f13',
        fontSize: 14,
        fontWeight: '600',
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: 16,
        paddingTop: 20,
        paddingBottom: 120,
    },
    progressSection: {
        backgroundColor: '#2a2016',
        borderRadius: 16,
        padding: 20,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.05)',
    },
    progressHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    sectionTitle: {
        color: 'white',
        fontSize: 18,
        fontWeight: '700',
    },
    timeRemaining: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: 'rgba(236, 127, 19, 0.1)',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
    },
    timeRemainingText: {
        color: '#ec7f13',
        fontSize: 12,
        fontWeight: '600',
    },
    progressBarContainer: {
        marginBottom: 30,
    },
    progressBarBackground: {
        height: 6,
        backgroundColor: '#393028',
        borderRadius: 3,
        marginBottom: 8,
        overflow: 'hidden',
    },
    progressBarFill: {
        height: '100%',
        backgroundColor: '#ec7f13',
        borderRadius: 3,
    },
    progressLabels: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    progressLabel: {
        color: '#9ca3af',
        fontSize: 12,
        fontWeight: '500',
    },
    progressSteps: {
        gap: 8,
    },
    progressStep: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 12,
    },
    stepIndicatorContainer: {
        alignItems: 'center',
        width: 32,
    },
    stepIndicator: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#393028',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1,
    },
    stepIndicatorCompleted: {
        backgroundColor: '#10b981',
    },
    stepIndicatorCurrent: {
        backgroundColor: '#ec7f13',
    },
    stepIndicatorUpcoming: {
        backgroundColor: '#393028',
    },
    stepConnector: {
        position: 'absolute',
        top: 32,
        width: 2,
        height: 40,
        backgroundColor: '#393028',
    },
    stepConnectorCompleted: {
        backgroundColor: '#10b981',
    },
    stepInfo: {
        flex: 1,
        paddingTop: 4,
    },
    stepLabel: {
        color: '#9ca3af',
        fontSize: 14,
        fontWeight: '500',
        marginBottom: 2,
    },
    stepLabelActive: {
        color: 'white',
        fontWeight: '600',
    },
    stepLabelUpcoming: {
        color: '#6b7280',
    },
    stepTime: {
        color: '#6b7280',
        fontSize: 12,
        fontWeight: '500',
    },
    summarySection: {
        backgroundColor: '#2a2016',
        borderRadius: 16,
        padding: 20,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.05)',
    },
    summaryHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    viewDetailsText: {
        color: '#ec7f13',
        fontSize: 14,
        fontWeight: '600',
    },
    restaurantInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 20,
        paddingBottom: 16,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255, 255, 255, 0.05)',
    },
    restaurantDetails: {
        flex: 1,
    },
    restaurantName: {
        color: 'white',
        fontSize: 16,
        fontWeight: '700',
        marginBottom: 2,
    },
    restaurantAddress: {
        color: '#9ca3af',
        fontSize: 12,
        fontWeight: '400',
    },
    orderItems: {
        gap: 12,
        marginBottom: 20,
    },
    orderItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    itemImageContainer: {
        position: 'relative',
    },
    itemImage: {
        width: 60,
        height: 60,
        borderRadius: 12,
    },
    itemImagePlaceholder: {
        width: 60,
        height: 60,
        borderRadius: 12,
        backgroundColor: '#393028',
        justifyContent: 'center',
        alignItems: 'center',
    },
    quantityBadge: {
        position: 'absolute',
        top: -4,
        right: -4,
        backgroundColor: '#ec7f13',
        width: 20,
        height: 20,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    quantityBadgeText: {
        color: 'white',
        fontSize: 10,
        fontWeight: '700',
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
        color: '#9ca3af',
        fontSize: 12,
        fontWeight: '400',
        marginBottom: 4,
    },
    itemPrice: {
        color: '#ec7f13',
        fontSize: 14,
        fontWeight: '700',
    },
    totalsContainer: {
        gap: 8,
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    totalLabel: {
        color: '#9ca3af',
        fontSize: 14,
        fontWeight: '400',
    },
    totalValue: {
        color: 'white',
        fontSize: 14,
        fontWeight: '500',
    },
    divider: {
        height: 1,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        marginVertical: 8,
    },
    finalTotalLabel: {
        color: 'white',
        fontSize: 16,
        fontWeight: '700',
    },
    finalTotalValue: {
        color: '#ec7f13',
        fontSize: 18,
        fontWeight: '700',
    },
    infoSection: {
        gap: 12,
        marginBottom: 16,
    },
    infoCard: {
        backgroundColor: '#2a2016',
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.05)',
    },
    infoHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 8,
    },
    infoTitle: {
        color: 'white',
        fontSize: 14,
        fontWeight: '600',
    },
    infoText: {
        color: '#9ca3af',
        fontSize: 14,
        lineHeight: 20,
    },
    supportSection: {
        backgroundColor: '#2a2016',
        borderRadius: 16,
        padding: 20,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.05)',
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
    bottomSpacer: {
        height: 120,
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