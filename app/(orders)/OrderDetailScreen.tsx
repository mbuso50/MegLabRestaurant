// app/(orders)/OrderDetailScreen.tsx - FIXED VERSION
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
    Alert,
    ActivityIndicator,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { fetchOrderById, updateOrderStatus } from '../../src/services/orderService';
import { useAuth } from '../../src/context/AuthContext';
import { useCart } from '../../src/context/CartContext';
import { formatPrice, formatDate, formatAddress } from '../../src/utils/formatting';
import { CartItem } from '../../src/types';

// Define proper types for the Firestore order data
interface FirestoreOrderData {
    id: string;
    orderNumber?: string;
    status?: string;
    items?: Array<{
        id?: string;
        menuItemId?: string;
        name: string;
        quantity: number;
        price: number;
        image?: string;
        description?: string;
        specialInstructions?: string;
        size?: string;
        toppings?: string[];
        category?: string;
    }>;
    subtotal?: number;
    tax?: number;
    deliveryFee?: number;
    total?: number;
    deliveryAddress?: string | any;
    paymentMethod?: string;
    paymentStatus?: string;
    createdAt?: string | Date;
    estimatedDelivery?: string | Date;
    restaurantName?: string;
    restaurantAddress?: string;
    customerName?: string;
    customerPhone?: string;
    customerId?: string;
    customerEmail?: string;
    notes?: string;
    driverInfo?: {
        name: string;
        phone: string;
        vehicle: string;
    };
    updatedAt?: string | Date;
}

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
    category?: string;
    menuItemId?: string;
}

interface OrderDetails {
    id: string;
    orderId: string;
    status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivered' | 'cancelled';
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
    customerId: string;
    customerEmail?: string;
    notes?: string;
    driverInfo?: {
        name: string;
        phone: string;
        vehicle: string;
    };
    createdAt: Date;
    updatedAt: Date;
}

export default function OrderDetailScreen() {
    const router = useRouter();
    const params = useLocalSearchParams();
    const { user } = useAuth();
    const { addItem } = useCart();

    const [orderDetails, setOrderDetails] = useState<OrderDetails | null>(null);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [addingToCart, setAddingToCart] = useState(false);

    const orderId = params.id as string;

    useEffect(() => {
        loadOrderDetails();
    }, [orderId]);

    const loadOrderDetails = async () => {
        try {
            setLoading(true);
            if (!orderId) {
                Alert.alert('Error', 'No order ID provided');
                router.back();
                return;
            }

            console.log('Loading order details for ID:', orderId);

            // Fetch actual order from Firestore
            const firestoreOrder = await fetchOrderById(orderId) as FirestoreOrderData | null;

            console.log('Firestore order data:', firestoreOrder);

            if (firestoreOrder) {
                // Log the raw data to see what fields exist
                console.log('Raw order data:', {
                    id: firestoreOrder.id,
                    orderNumber: firestoreOrder.orderNumber,
                    status: firestoreOrder.status,
                    itemsCount: firestoreOrder.items?.length || 0,
                    items: firestoreOrder.items,
                    customerName: firestoreOrder.customerName,
                    customerEmail: firestoreOrder.customerEmail,
                    total: firestoreOrder.total
                });

                // Transform the Firestore data to match our interface
                const transformedOrder: OrderDetails = {
                    id: firestoreOrder.id,
                    orderId: firestoreOrder.orderNumber || `#${firestoreOrder.id.substring(0, 8).toUpperCase()}`,
                    status: (firestoreOrder.status as any) || 'pending',
                    items: (firestoreOrder.items || []).map((item: any, index: number) => ({
                        id: item.id || item.menuItemId || `item-${Date.now()}-${index}`,
                        menuItemId: item.menuItemId || item.id,
                        name: item.name || 'Unknown Item',
                        quantity: item.quantity || 1,
                        price: item.price || 0,
                        image: item.image || 'https://via.placeholder.com/150',
                        specialInstructions: item.specialInstructions,
                        size: item.size,
                        toppings: item.toppings || [],
                        description: item.description,
                        category: item.category,
                    })),
                    subtotal: firestoreOrder.subtotal || 0,
                    tax: firestoreOrder.tax || 0,
                    deliveryFee: firestoreOrder.deliveryFee || 49.99, // Default delivery fee
                    total: firestoreOrder.total || 0,
                    deliveryAddress: formatAddress(firestoreOrder.deliveryAddress) ||
                        (firestoreOrder.customerName ? `Delivery for ${firestoreOrder.customerName}` : 'No address provided'),
                    paymentMethod: firestoreOrder.paymentMethod || 'Cash on Delivery',
                    paymentStatus: (firestoreOrder.paymentStatus as any) || 'pending',
                    orderDate: firestoreOrder.createdAt || new Date(),
                    estimatedDelivery: firestoreOrder.estimatedDelivery || new Date(Date.now() + 45 * 60000),
                    restaurantName: firestoreOrder.restaurantName || 'MegLab Restaurant',
                    restaurantAddress: firestoreOrder.restaurantAddress || '456 Food Street, Johannesburg',
                    customerName: firestoreOrder.customerName || user?.displayName || 'Customer',
                    customerPhone: firestoreOrder.customerPhone || user?.phoneNumber || 'No phone provided',
                    customerEmail: firestoreOrder.customerEmail || user?.email || '',
                    customerId: firestoreOrder.customerId || user?.uid || '',
                    notes: firestoreOrder.notes,
                    driverInfo: firestoreOrder.driverInfo,
                    createdAt: firestoreOrder.createdAt ? new Date(firestoreOrder.createdAt) : new Date(),
                    updatedAt: firestoreOrder.updatedAt ? new Date(firestoreOrder.updatedAt) : new Date(),
                };

                console.log('Transformed order:', transformedOrder);
                setOrderDetails(transformedOrder);
            } else {
                console.warn('Order not found for ID:', orderId);
                Alert.alert('Order Not Found', 'This order could not be found in the database.', [
                    { text: 'OK', onPress: () => router.back() }
                ]);
            }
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

        // Check if the order was paid for
        if (orderDetails.paymentStatus !== 'completed') {
            Alert.alert(
                'Cannot Reorder',
                'This order was not paid for. Only paid orders can be reordered.',
                [{ text: 'OK', style: 'default' }]
            );
            return;
        }

        // Filter items that have menuItemId (actual food items from the menu)
        const validItems = orderDetails.items.filter(item =>
            item.menuItemId && item.name && item.price > 0
        );

        if (validItems.length === 0) {
            Alert.alert(
                'No Reorderable Items',
                'This order does not contain any items that can be reordered.'
            );
            return;
        }

        Alert.alert(
            'Reorder Items',
            `Add ${validItems.length} item${validItems.length !== 1 ? 's' : ''} from this order to your cart?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Add to Cart',
                    onPress: async () => {
                        try {
                            setAddingToCart(true);

                            // Add each item to cart
                            for (const item of validItems) {
                                const cartItem: CartItem = {
                                    id: `reorder-${Date.now()}-${item.id}`,
                                    itemId: item.menuItemId || item.id,
                                    name: item.name,
                                    price: item.price,
                                    quantity: item.quantity,
                                    image: item.image || 'https://via.placeholder.com/150',
                                    description: item.description || '',
                                    category: item.category || 'Food',
                                    specialInstructions: item.specialInstructions || '',
                                    size: item.size || 'regular',
                                    toppings: item.toppings || []
                                };
                                await addItem(cartItem);
                            }

                            Alert.alert(
                                'Success',
                                `Added ${validItems.length} item${validItems.length !== 1 ? 's' : ''} to your cart!`
                            );
                            router.push('/(user)/CartScreen');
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

    // Rest of your component remains the same...
    const handleContactSupport = () => {
        Alert.alert(
            'Contact Support',
            'Choose an option:',
            [
                {
                    text: 'Call Restaurant',
                    onPress: () => {
                        // In a real app, this would use Linking
                        Alert.alert('Info', 'Calling restaurant...');
                    }
                },
                {
                    text: 'Send Message',
                    onPress: () => {
                        Alert.alert('Info', 'Opening chat...');
                    }
                },
                { text: 'Cancel', style: 'cancel' }
            ]
        );
    };

    const handleRateOrder = () => {
        if (!orderDetails) return;

        Alert.alert(
            'Rate Your Order',
            `How was your order ${orderDetails.orderId}?`,
            [
                {
                    text: '⭐️ Poor',
                    onPress: () => submitRating(1)
                },
                {
                    text: '⭐️⭐️ Fair',
                    onPress: () => submitRating(2)
                },
                {
                    text: '⭐️⭐️⭐️ Good',
                    onPress: () => submitRating(3)
                },
                {
                    text: '⭐️⭐️⭐️⭐️ Very Good',
                    onPress: () => submitRating(4)
                },
                {
                    text: '⭐️⭐️⭐️⭐️⭐️ Excellent',
                    onPress: () => submitRating(5)
                },
                { text: 'Cancel', style: 'cancel' }
            ]
        );
    };

    const submitRating = async (rating: number) => {
        try {
            Alert.alert('Thank You!', `You rated this order ${rating} stars`);
        } catch (error) {
            console.error('Error submitting rating:', error);
            Alert.alert('Error', 'Failed to submit rating');
        }
    };

    const handleCancelOrder = async () => {
        if (!orderDetails || !['pending', 'confirmed'].includes(orderDetails.status)) {
            Alert.alert('Cannot Cancel', 'This order cannot be cancelled at this stage.');
            return;
        }

        Alert.alert(
            'Cancel Order',
            'Are you sure you want to cancel this order?',
            [
                { text: 'No', style: 'cancel' },
                {
                    text: 'Yes, Cancel',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            setUpdating(true);
                            await updateOrderStatus(orderDetails.id, 'cancelled');
                            setOrderDetails(prev => prev ? { ...prev, status: 'cancelled' } : null);
                            Alert.alert('Order Cancelled', 'Your order has been cancelled.');
                        } catch (error: any) {
                            console.error('Error cancelling order:', error);
                            Alert.alert('Error', `Failed to cancel order: ${error.message}`);
                        } finally {
                            setUpdating(false);
                        }
                    }
                }
            ]
        );
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'delivered': return '#10b981';
            case 'preparing': return '#ec7f13';
            case 'ready': return '#3b82f6';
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
            case 'cancelled': return 'cancel';
            case 'confirmed': return 'verified';
            default: return 'pending';
        }
    };

    const formatDateTime = (date: string | Date) => {
        return formatDate(date, true);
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
                    <Text style={styles.specialInstructions}>{item.specialInstructions}</Text>
                )}

                {item.size && item.size !== 'regular' && (
                    <Text style={styles.itemSize}>Size: {item.size}</Text>
                )}

                {item.toppings && item.toppings.length > 0 && (
                    <Text style={styles.itemToppings}>
                        Toppings: {item.toppings.join(', ')}
                    </Text>
                )}

                {item.category && (
                    <Text style={styles.itemCategory}>Category: {item.category}</Text>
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
                        style={styles.backButton}
                        onPress={handleBack}
                    >
                        <Text style={styles.backButtonStyle}>Go Back</Text>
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
                    style={styles.backButton}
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
                        Ordered on {formatDateTime(orderDetails.orderDate)}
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
                                    {formatDateTime(orderDetails.estimatedDelivery)}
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
                    disabled={updating}
                >
                    <MaterialIcons name="support-agent" size={20} color="#ec7f13" />
                    <Text style={styles.secondaryButtonText}>Support</Text>
                </TouchableOpacity>

                {['pending', 'confirmed'].includes(orderDetails.status) && (
                    <TouchableOpacity
                        style={[styles.actionButton, styles.dangerButton]}
                        onPress={handleCancelOrder}
                        disabled={updating}
                    >
                        {updating ? (
                            <ActivityIndicator size="small" color="white" />
                        ) : (
                            <>
                                <MaterialIcons name="cancel" size={20} color="white" />
                                <Text style={styles.dangerButtonText}>Cancel</Text>
                            </>
                        )}
                    </TouchableOpacity>
                )}

                {orderDetails.status === 'delivered' && (
                    <TouchableOpacity
                        style={[styles.actionButton, styles.tertiaryButton]}
                        onPress={handleRateOrder}
                        disabled={updating}
                    >
                        <MaterialIcons name="star" size={20} color="#fbbf24" />
                        <Text style={styles.tertiaryButtonText}>Rate</Text>
                    </TouchableOpacity>
                )}

                <TouchableOpacity
                    style={[styles.actionButton, styles.primaryButton]}
                    onPress={handleReorder}
                    disabled={updating || addingToCart}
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

// Keep the styles the same as before...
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
    backButtonStyle: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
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
    itemCategory: {
        color: '#9ca3af',
        fontSize: 12,
        marginBottom: 4,
        fontStyle: 'italic',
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
    dangerButton: {
        backgroundColor: '#ef4444',
    },
    tertiaryButton: {
        backgroundColor: '#2a2016',
        borderWidth: 1,
        borderColor: '#fbbf24',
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
    dangerButtonText: {
        color: 'white',
        fontSize: 14,
        fontWeight: '700',
    },
    tertiaryButtonText: {
        color: '#fbbf24',
        fontSize: 14,
        fontWeight: '600',
    },
    bottomSpacer: {
        height: 20,
    },
});