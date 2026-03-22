import { MaterialIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

interface OrderItem {
    id: string;
    name: string;
    quantity: number;
    price: number;
    image?: string;
    specialInstructions?: string;
    size?: string;
    toppings?: string[];
    description?: string;
}

interface OrderDetails {
    id: string;
    orderId: string;
    status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivered' | 'cancelled' | 'on_the_way';
    items: OrderItem[];
    subtotal: number;
    tax: number;
    deliveryFee: number;
    total: number;
    deliveryAddress: string;
    paymentMethod: string;
    paymentStatus: 'pending' | 'completed' | 'failed' | 'refunded';
    orderDate: string | Date;
    estimatedDelivery: string | Date;
    restaurantName: string;
    restaurantAddress: string;
    customerName: string;
    customerPhone: string;
    customerEmail?: string;
    notes?: string;
    driverInfo?: {
        name: string;
        phone: string;
        vehicle: string;
    };
}

export default function OrderDetailScreen() {
    const router = useRouter();
    const { id } = useLocalSearchParams();

    const [orderDetails, setOrderDetails] = useState<OrderDetails | null>(null);
    const [loading, setLoading] = useState(true);
    const [addingToCart, setAddingToCart] = useState(false);

    useEffect(() => {
        loadOrderDetails();
    }, [id]);

    const loadOrderDetails = async () => {
        try {
            setLoading(true);

            // Mock data - replace with actual API call
            const mockOrder: OrderDetails = {
                id: id as string,
                orderId: `#MLAB-${(id as string).substring(0, 8).toUpperCase()}`,
                status: 'delivered',
                items: [
                    {
                        id: '1',
                        name: 'Spicy Miso Ramen',
                        quantity: 1,
                        price: 14.00,
                        image: 'https://via.placeholder.com/150',
                        specialInstructions: 'Extra Spicy',
                        description: 'Delicious spicy ramen',
                    },
                    {
                        id: '2',
                        name: 'Gyoza (6pc)',
                        quantity: 1,
                        price: 6.50,
                        image: 'https://via.placeholder.com/150',
                        description: 'Steamed dumplings',
                    },
                ],
                subtotal: 20.50,
                tax: 3.08,
                deliveryFee: 2.50,
                total: 26.08,
                deliveryAddress: '123 Main Street, Apt 4B\nNew York, NY 10001',
                paymentMethod: 'Visa ending in 4242',
                paymentStatus: 'completed',
                orderDate: '2024-01-15T19:10:00',
                estimatedDelivery: '2024-01-15T19:45:00',
                restaurantName: 'MegLab Ramen House',
                restaurantAddress: '456 Ramen Street, NYC 10002',
                customerName: 'John Doe',
                customerPhone: '+1 (555) 123-4567',
                customerEmail: 'john@example.com',
                notes: 'Please ring the bell twice',
                driverInfo: {
                    name: 'Mike Johnson',
                    phone: '+1 (555) 987-6543',
                    vehicle: 'Motorcycle - Red Honda',
                },
            };

            await new Promise(resolve => setTimeout(resolve, 500));
            setOrderDetails(mockOrder);
        } catch (error: any) {
            console.error('Error fetching order:', error);
            Alert.alert('Error', `Failed to load order details: ${error.message || 'Unknown error'}`);
            router.back();
        } finally {
            setLoading(false);
        }
    };

    const handleBack = () => {
        router.back();
    };

    const handleReorder = async () => {
        if (!orderDetails) return;

        Alert.alert(
            'Reorder Items',
            `Add ${orderDetails.items.length} item${orderDetails.items.length !== 1 ? 's' : ''} from this order to your cart?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Add to Cart',
                    onPress: async () => {
                        try {
                            setAddingToCart(true);
                            // Simulate API call
                            await new Promise(resolve => setTimeout(resolve, 1000));
                            Alert.alert(
                                'Success',
                                `Added ${orderDetails.items.length} item${orderDetails.items.length !== 1 ? 's' : ''} to your cart!`
                            );
                            // FIXED: Use params object for navigation
                            router.push({ pathname: '/(user)/CartFlow' });
                        } catch (error: any) {
                            console.error('Error adding items to cart:', error);
                            Alert.alert('Error', `Failed to add items to cart: ${error.message}`);
                        } finally {
                            setAddingToCart(false);
                        }
                    }
                }
            ]
        );
    };

    const handleContactSupport = () => {
        Alert.alert(
            'Contact Support',
            'Choose an option:',
            [
                {
                    text: 'Call Restaurant',
                    onPress: () => Alert.alert('Info', 'Calling restaurant...'),
                },
                {
                    text: 'Send Message',
                    onPress: () => Alert.alert('Info', 'Opening chat...'),
                },
                { text: 'Cancel', style: 'cancel' }
            ]
        );
    };

    const handleTrackOrder = () => {
        if (orderDetails?.status === 'on_the_way') {
            // FIXED: Use params object instead of string interpolation
            router.push({
                pathname: '/(orders)/TrackOrderScreen',
                params: { id: orderDetails.id }
            });
        } else {
            Alert.alert('Tracking Unavailable', 'Tracking is only available for orders that are on the way.');
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'delivered': return '#10b981';
            case 'preparing': return '#ec7f13';
            case 'ready': return '#3b82f6';
            case 'on_the_way': return '#8b5cf6';
            case 'cancelled': return '#ef4444';
            case 'confirmed': return '#8b5cf6';
            default: return '#6b7280';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'delivered': return 'check-circle';
            case 'preparing': return 'restaurant';
            case 'ready': return 'local-shipping';
            case 'on_the_way': return 'delivery-dining';
            case 'cancelled': return 'cancel';
            case 'confirmed': return 'verified';
            default: return 'pending';
        }
    };

    const formatPrice = (price: number) => {
        return `$${price.toFixed(2)}`;
    };

    const formatDate = (date: string | Date) => {
        const dateObj = typeof date === 'string' ? new Date(date) : date;
        return dateObj.toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const renderOrderItem = (item: OrderItem) => (
        <View key={item.id} style={styles.orderItem}>
            <Image
                source={{ uri: item.image || 'https://via.placeholder.com/150' }}
                style={styles.itemImage}
                resizeMode="cover"
            />
            <View style={styles.itemDetails}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemQuantity}>×{item.quantity}</Text>

                {item.description && (
                    <Text style={styles.itemDescription}>{item.description}</Text>
                )}

                {item.specialInstructions && (
                    <Text style={styles.specialInstructions}>Note: {item.specialInstructions}</Text>
                )}

                {item.size && item.size !== 'regular' && (
                    <Text style={styles.itemSize}>Size: {item.size}</Text>
                )}

                {item.toppings && item.toppings.length > 0 && (
                    <Text style={styles.itemToppings}>
                        Toppings: {item.toppings.join(', ')}
                    </Text>
                )}

                <Text style={styles.itemPrice}>{formatPrice(item.price * item.quantity)}</Text>
            </View>
        </View>
    );

    if (loading) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#ec7f13" />
                    <Text style={styles.loadingText}>Loading Order Details...</Text>
                </View>
            </SafeAreaView>
        );
    }

    if (!orderDetails) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.errorContainer}>
                    <MaterialIcons name="error-outline" size={64} color="#ec7f13" />
                    <Text style={styles.errorText}>Order not found</Text>
                    <TouchableOpacity
                        style={styles.errorBackButton}
                        onPress={handleBack}
                    >
                        <Text style={styles.errorBackButtonText}>Go Back</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#221910" />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.headerBackButton}
                    onPress={handleBack}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                    <MaterialIcons name="arrow-back" size={24} color="white" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Order Details</Text>
                <View style={styles.headerSpacer} />
            </View>

            <ScrollView
                style={styles.scrollView}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {/* Order Status */}
                <View style={styles.statusCard}>
                    <View style={styles.statusHeader}>
                        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(orderDetails.status) }]}>
                            <MaterialIcons
                                name={getStatusIcon(orderDetails.status) as any}
                                size={20}
                                color="white"
                            />
                        </View>
                        <View style={styles.statusInfo}>
                            <Text style={styles.statusText}>
                                {orderDetails.status.charAt(0).toUpperCase() + orderDetails.status.slice(1)}
                            </Text>
                            <Text style={styles.orderId}>{orderDetails.orderId}</Text>
                        </View>
                    </View>
                    <Text style={styles.orderDate}>
                        Ordered on {formatDate(orderDetails.orderDate)}
                    </Text>

                    {orderDetails.notes && (
                        <View style={styles.notesContainer}>
                            <MaterialIcons name="notes" size={16} color="#ec7f13" />
                            <Text style={styles.notesText}>{orderDetails.notes}</Text>
                        </View>
                    )}
                </View>

                {/* Order Items */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Order Items ({orderDetails.items.length})</Text>
                    <View style={styles.orderItems}>
                        {orderDetails.items.map(renderOrderItem)}
                    </View>
                </View>

                {/* Order Summary */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Order Summary</Text>
                    <View style={styles.summaryGrid}>
                        <View style={styles.summaryRow}>
                            <Text style={styles.summaryLabel}>Subtotal</Text>
                            <Text style={styles.summaryValue}>{formatPrice(orderDetails.subtotal)}</Text>
                        </View>
                        <View style={styles.summaryRow}>
                            <Text style={styles.summaryLabel}>Tax (15%)</Text>
                            <Text style={styles.summaryValue}>{formatPrice(orderDetails.tax)}</Text>
                        </View>
                        <View style={styles.summaryRow}>
                            <Text style={styles.summaryLabel}>Delivery Fee</Text>
                            <Text style={styles.summaryValue}>{formatPrice(orderDetails.deliveryFee)}</Text>
                        </View>
                        <View style={styles.divider} />
                        <View style={styles.summaryRow}>
                            <Text style={styles.totalLabel}>Total</Text>
                            <Text style={styles.totalValue}>{formatPrice(orderDetails.total)}</Text>
                        </View>
                    </View>
                </View>

                {/* Delivery Info */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Delivery Information</Text>
                    <View style={styles.infoCard}>
                        <View style={styles.infoRow}>
                            <MaterialIcons name="person" size={20} color="#ec7f13" />
                            <View style={styles.infoContent}>
                                <Text style={styles.infoLabel}>Customer</Text>
                                <Text style={styles.infoText}>{orderDetails.customerName}</Text>
                                {orderDetails.customerEmail && (
                                    <Text style={styles.infoSubtext}>{orderDetails.customerEmail}</Text>
                                )}
                                {orderDetails.customerPhone && (
                                    <Text style={styles.infoSubtext}>{orderDetails.customerPhone}</Text>
                                )}
                            </View>
                        </View>
                        <View style={styles.infoRow}>
                            <MaterialIcons name="location-on" size={20} color="#ec7f13" />
                            <View style={styles.infoContent}>
                                <Text style={styles.infoLabel}>Delivery Address</Text>
                                <Text style={styles.infoText}>{orderDetails.deliveryAddress}</Text>
                            </View>
                        </View>
                        <View style={styles.infoRow}>
                            <MaterialIcons name="schedule" size={20} color="#ec7f13" />
                            <View style={styles.infoContent}>
                                <Text style={styles.infoLabel}>Estimated Delivery</Text>
                                <Text style={styles.infoText}>
                                    {formatDate(orderDetails.estimatedDelivery)}
                                </Text>
                            </View>
                        </View>
                    </View>
                </View>

                {/* Restaurant Info */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Restaurant</Text>
                    <View style={styles.infoCard}>
                        <View style={styles.infoRow}>
                            <MaterialIcons name="restaurant" size={20} color="#ec7f13" />
                            <View style={styles.infoContent}>
                                <Text style={styles.infoLabel}>{orderDetails.restaurantName}</Text>
                                <Text style={styles.infoText}>{orderDetails.restaurantAddress}</Text>
                            </View>
                        </View>
                    </View>
                </View>

                {/* Payment Info */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Payment Information</Text>
                    <View style={styles.infoCard}>
                        <View style={styles.infoRow}>
                            <MaterialIcons name="payment" size={20} color="#ec7f13" />
                            <View style={styles.infoContent}>
                                <Text style={styles.infoLabel}>Payment Method</Text>
                                <Text style={styles.infoText}>{orderDetails.paymentMethod}</Text>
                            </View>
                        </View>
                        <View style={styles.infoRow}>
                            <MaterialIcons name="credit-score" size={20} color="#ec7f13" />
                            <View style={styles.infoContent}>
                                <Text style={styles.infoLabel}>Payment Status</Text>
                                <Text style={[
                                    styles.infoText,
                                    {
                                        color: orderDetails.paymentStatus === 'completed' ? '#10b981' :
                                            orderDetails.paymentStatus === 'failed' ? '#ef4444' : '#ec7f13'
                                    }
                                ]}>
                                    {orderDetails.paymentStatus.charAt(0).toUpperCase() + orderDetails.paymentStatus.slice(1)}
                                </Text>
                            </View>
                        </View>
                    </View>
                </View>

                {/* Driver Info (if available) */}
                {orderDetails.driverInfo && (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Driver Information</Text>
                        <View style={styles.infoCard}>
                            <View style={styles.infoRow}>
                                <MaterialIcons name="delivery-dining" size={20} color="#ec7f13" />
                                <View style={styles.infoContent}>
                                    <Text style={styles.infoLabel}>Driver</Text>
                                    <Text style={styles.infoText}>{orderDetails.driverInfo.name}</Text>
                                    <Text style={styles.infoSubtext}>{orderDetails.driverInfo.phone}</Text>
                                    <Text style={styles.infoSubtext}>{orderDetails.driverInfo.vehicle}</Text>
                                </View>
                            </View>
                        </View>
                    </View>
                )}

                {/* Bottom Spacer */}
                <View style={styles.bottomSpacer} />
            </ScrollView>

            {/* Action Buttons */}
            <View style={styles.actionContainer}>
                <TouchableOpacity
                    style={[styles.actionButton, styles.secondaryButton]}
                    onPress={handleContactSupport}
                >
                    <MaterialIcons name="support-agent" size={20} color="#ec7f13" />
                    <Text style={styles.secondaryButtonText}>Support</Text>
                </TouchableOpacity>

                {orderDetails.status === 'on_the_way' && (
                    <TouchableOpacity
                        style={[styles.actionButton, styles.trackButton]}
                        onPress={handleTrackOrder}
                    >
                        <MaterialIcons name="gps-fixed" size={20} color="#3b82f6" />
                        <Text style={styles.trackButtonText}>Track</Text>
                    </TouchableOpacity>
                )}

                <TouchableOpacity
                    style={[styles.actionButton, styles.primaryButton]}
                    onPress={handleReorder}
                    disabled={addingToCart}
                >
                    {addingToCart ? (
                        <ActivityIndicator size="small" color="white" />
                    ) : (
                        <>
                            <MaterialIcons name="replay" size={20} color="white" />
                            <Text style={styles.primaryButtonText}>Reorder</Text>
                        </>
                    )}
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
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        color: '#ec7f13',
        marginTop: 16,
        fontSize: 16,
        fontWeight: '600',
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    errorText: {
        color: '#ec7f13',
        fontSize: 18,
        fontWeight: '600',
        marginTop: 16,
        marginBottom: 24,
        textAlign: 'center',
    },
    errorBackButton: {
        backgroundColor: '#ec7f13',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 8,
    },
    errorBackButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
    },
    // Header styles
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
    headerBackButton: {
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
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: 16,
        paddingTop: 16,
        paddingBottom: 100,
    },
    statusCard: {
        backgroundColor: '#2a2016',
        borderRadius: 16,
        padding: 20,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    statusHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 8,
    },
    statusBadge: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    statusInfo: {
        flex: 1,
    },
    statusText: {
        color: 'white',
        fontSize: 18,
        fontWeight: '700',
    },
    orderId: {
        color: '#9ca3af',
        fontSize: 14,
        fontWeight: '500',
    },
    orderDate: {
        color: '#9ca3af',
        fontSize: 12,
        fontWeight: '400',
    },
    notesContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginTop: 8,
        padding: 8,
        backgroundColor: 'rgba(236, 127, 19, 0.1)',
        borderRadius: 8,
    },
    notesText: {
        color: '#ec7f13',
        fontSize: 12,
        flex: 1,
    },
    section: {
        marginBottom: 16,
    },
    sectionTitle: {
        color: 'white',
        fontSize: 18,
        fontWeight: '700',
        marginBottom: 12,
    },
    orderItems: {
        backgroundColor: '#2a2016',
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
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
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 4,
    },
    itemDescription: {
        color: '#9ca3af',
        fontSize: 12,
        marginBottom: 4,
        fontStyle: 'italic',
    },
    itemQuantity: {
        color: '#ec7f13',
        fontSize: 14,
        fontWeight: '500',
        marginBottom: 4,
    },
    specialInstructions: {
        color: '#ec7f13',
        fontSize: 12,
        fontStyle: 'italic',
        marginBottom: 2,
    },
    itemSize: {
        color: '#9ca3af',
        fontSize: 12,
        marginBottom: 2,
    },
    itemToppings: {
        color: '#9ca3af',
        fontSize: 12,
        marginBottom: 4,
    },
    itemPrice: {
        color: 'white',
        fontSize: 16,
        fontWeight: '700',
        marginTop: 4,
    },
    summaryGrid: {
        backgroundColor: '#2a2016',
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    summaryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    summaryLabel: {
        color: '#9ca3af',
        fontSize: 14,
        fontWeight: '400',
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
        color: '#10b981',
        fontSize: 18,
        fontWeight: '800',
    },
    infoCard: {
        backgroundColor: '#2a2016',
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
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
        fontWeight: '500',
        lineHeight: 20,
    },
    infoSubtext: {
        color: '#9ca3af',
        fontSize: 12,
        fontWeight: '400',
        lineHeight: 16,
    },
    actionContainer: {
        flexDirection: 'row',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: '#221910',
        borderTopWidth: 1,
        borderTopColor: 'rgba(255, 255, 255, 0.1)',
        gap: 12,
    },
    actionButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 12,
    },
    primaryButton: {
        backgroundColor: '#ec7f13',
    },
    secondaryButton: {
        backgroundColor: '#2a2016',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    trackButton: {
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        borderWidth: 1,
        borderColor: 'rgba(59, 130, 246, 0.3)',
    },
    primaryButtonText: {
        color: 'white',
        fontSize: 14,
        fontWeight: '700',
    },
    secondaryButtonText: {
        color: '#ec7f13',
        fontSize: 14,
        fontWeight: '600',
    },
    trackButtonText: {
        color: '#3b82f6',
        fontSize: 14,
        fontWeight: '600',
    },
    bottomSpacer: {
        height: 20,
    },
});