// File: app/(admin)/OrderManagementScreen.tsx
import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    SafeAreaView,
    TextInput,
    Alert,
    RefreshControl,
    ActivityIndicator,
    Platform,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { COLORS } from '../../src/validation/color';
import { useAuthContext } from '../../src/context/AuthContext';
import { ServiceFactory } from '../../src/services/ServiceFactory';
import { Order as ServiceOrder } from '../../src/types/order';

// Map the service Order type to our local interface
interface LocalOrder {
    id: string;
    orderNumber: string;
    customerName: string;
    customerEmail: string;
    customerPhone?: string;
    items: LocalOrderItem[];
    totalAmount: number;
    tax: number;
    deliveryFee: number;
    finalAmount: number;
    status: 'pending' | 'preparing' | 'ready' | 'completed' | 'cancelled';
    orderType: 'dining' | 'delivery' | 'takeaway';
    createdAt: any;
    address?: {
        street: string;
        suburb: string;
        city: string;
        province: string;
        postalCode: string;
    };
    paymentMethod?: string;
    notes?: string;
}

interface LocalOrderItem {
    id: string;
    name: string;
    quantity: number;
    price: number;
    notes?: string;
}

// Helper function to map OrderType to LocalOrder
const mapOrderToLocalOrder = (order: ServiceOrder): LocalOrder => {
    return {
        id: order.id,
        orderNumber: order.orderNumber,
        customerName: order.userName,
        customerEmail: order.userEmail,
        customerPhone: order.userPhone,
        items: order.items.map(item => ({
            id: item.id,
            name: item.name,
            quantity: item.quantity,
            price: item.price,
            total: item.total
        })),
        totalAmount: order.subtotal,
        tax: order.tax,
        deliveryFee: order.deliveryFee,
        finalAmount: order.total,
        status: order.status as 'pending' | 'preparing' | 'ready' | 'completed' | 'cancelled',
        orderType: order.type as 'dining' | 'delivery' | 'takeaway',
        createdAt: order.createdAt,
        address: order.address ? {
            street: order.address.street || '',
            suburb: order.address.suburb || '',
            city: order.address.city || '',
            province: order.address.province || '',
            postalCode: order.address.postalCode || ''
        } : undefined,
        paymentMethod: order.paymentMethod,
        notes: order.specialInstructions
    };
};

export default function OrderManagementScreen() {
    const router = useRouter();
    const params = useLocalSearchParams();
    const orderId = params.orderId as string;
    const { user } = useAuthContext();

    // States
    const [mode, setMode] = useState<'list' | 'detail'>('list');
    const [orders, setOrders] = useState<LocalOrder[]>([]);
    const [selectedOrder, setSelectedOrder] = useState<LocalOrder | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('all');
    const [updatingStatus, setUpdatingStatus] = useState(false);

    // Load orders
    const loadOrders = useCallback(async () => {
        try {
            setLoading(true);
            const orderService = ServiceFactory.getOrderService();
            const ordersData = await orderService.getAll();
            // Map the service orders to local order format
            const mappedOrders = ordersData.map(mapOrderToLocalOrder);
            setOrders(mappedOrders);
        } catch (error) {
            console.error('Error loading orders:', error);
            Alert.alert('Error', 'Failed to load orders');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        loadOrders();
    }, [loadOrders]);

    // Handle order detail view
    useEffect(() => {
        if (orderId && mode === 'detail') {
            loadOrderDetails(orderId);
        }
    }, [orderId, mode]);

    const loadOrderDetails = async (id: string) => {
        try {
            setLoading(true);
            const orderService = ServiceFactory.getOrderService();
            const order = await orderService.get(id);

            if (order) {
                const mappedOrder = mapOrderToLocalOrder(order);
                setSelectedOrder(mappedOrder);
            } else {
                Alert.alert('Error', 'Order not found');
                setMode('list');
            }
        } catch (error) {
            console.error('Error loading order details:', error);
            Alert.alert('Error', 'Failed to load order details');
            setMode('list');
        } finally {
            setLoading(false);
        }
    };

    // Update order status
    const updateOrderStatus = async (orderId: string, newStatus: string) => {
        if (!user || user.role !== 'admin') {
            Alert.alert('Access Denied', 'Admin privileges required');
            return;
        }

        try {
            setUpdatingStatus(true);
            const orderService = ServiceFactory.getOrderService();
            await orderService.updateStatus(orderId, newStatus);

            // Update local state
            setOrders(prev => prev.map(order =>
                order.id === orderId ? { ...order, status: newStatus as LocalOrder['status'] } : order
            ));

            if (selectedOrder?.id === orderId) {
                setSelectedOrder(prev => prev ? { ...prev, status: newStatus as LocalOrder['status'] } : null);
            }

            Alert.alert('Success', `Order status updated to ${newStatus}`);
        } catch (error) {
            console.error('Error updating order status:', error);
            Alert.alert('Error', 'Failed to update order status');
        } finally {
            setUpdatingStatus(false);
        }
    };

    // Filter orders
    const filteredOrders = orders.filter(order => {
        const matchesSearch = searchQuery === '' ||
            order.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            order.orderNumber.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    // Helper functions
    const getStatusColor = (status: string): string => {
        switch (status) {
            case 'pending': return '#f59e0b';
            case 'preparing': return '#ec7f13';
            case 'ready': return '#10b981';
            case 'completed': return '#64748b';
            case 'cancelled': return '#ef4444';
            default: return '#64748b';
        }
    };

    const formatCurrency = (amount: number): string => {
        return new Intl.NumberFormat('en-ZA', {
            style: 'currency',
            currency: 'ZAR',
            minimumFractionDigits: 2,
        }).format(amount);
    };

    const formatDate = (timestamp: any): string => {
        if (!timestamp) return '';
        const date = timestamp?.toDate ? timestamp.toDate() : new Date(timestamp);
        return date.toLocaleDateString('en-ZA', {
            day: 'numeric',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    // Render List View
    const renderListView = () => (
        <>
            {/* Search Bar */}
            <View style={styles.searchContainer}>
                <View style={styles.searchInputContainer}>
                    <MaterialIcons name="search" size={20} color={COLORS.text.secondary} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search orders..."
                        placeholderTextColor={COLORS.text.placeholder}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                </View>
            </View>

            {/* Status Filters */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
                {['all', 'pending', 'preparing', 'ready', 'completed', 'cancelled'].map(status => (
                    <TouchableOpacity
                        key={status}
                        style={[
                            styles.filterButton,
                            statusFilter === status && styles.filterButtonActive
                        ]}
                        onPress={() => setStatusFilter(status)}
                    >
                        <Text style={[
                            styles.filterText,
                            statusFilter === status && styles.filterTextActive
                        ]}>
                            {status === 'all' ? 'All' : status.charAt(0).toUpperCase() + status.slice(1)}
                        </Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>

            {/* Orders List */}
            <ScrollView
                style={styles.scrollView}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={loadOrders}
                        tintColor={COLORS.primary.orange}
                        colors={[COLORS.primary.orange]}
                    />
                }
            >
                {loading ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color={COLORS.primary.orange} />
                        <Text style={styles.loadingText}>Loading orders...</Text>
                    </View>
                ) : filteredOrders.length === 0 ? (
                    <View style={styles.emptyState}>
                        <MaterialIcons name="receipt-long" size={48} color={COLORS.text.secondary} />
                        <Text style={styles.emptyStateText}>No orders found</Text>
                        <Text style={styles.emptyStateSubtext}>
                            {searchQuery || statusFilter !== 'all'
                                ? 'Try changing your filters'
                                : 'No orders have been placed yet'}
                        </Text>
                    </View>
                ) : (
                    <View style={styles.ordersList}>
                        {filteredOrders.map(order => (
                            <TouchableOpacity
                                key={order.id}
                                style={styles.orderCard}
                                onPress={() => {
                                    setSelectedOrder(order);
                                    setMode('detail');
                                }}
                            >
                                <View style={styles.orderHeader}>
                                    <View>
                                        <Text style={styles.orderNumber}>{order.orderNumber}</Text>
                                        <Text style={styles.customerName}>{order.customerName}</Text>
                                        <Text style={styles.orderDate}>{formatDate(order.createdAt)}</Text>
                                    </View>
                                    <View style={[styles.statusBadge, { backgroundColor: `${getStatusColor(order.status)}20` }]}>
                                        <Text style={[styles.statusText, { color: getStatusColor(order.status) }]}>
                                            {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                                        </Text>
                                    </View>
                                </View>

                                <View style={styles.orderDetails}>
                                    <View style={styles.orderType}>
                                        <MaterialIcons
                                            name={order.orderType === 'dining' ? 'table-restaurant' :
                                                order.orderType === 'delivery' ? 'delivery-dining' : 'takeout-dining' as any}
                                            size={16}
                                            color={COLORS.text.secondary}
                                        />
                                        <Text style={styles.orderTypeText}>
                                            {order.orderType.charAt(0).toUpperCase() + order.orderType.slice(1)}
                                        </Text>
                                    </View>
                                    <Text style={styles.itemCount}>
                                        {order.items.length} item{order.items.length !== 1 ? 's' : ''}
                                    </Text>
                                </View>

                                <View style={styles.orderFooter}>
                                    <Text style={styles.orderAmount}>{formatCurrency(order.finalAmount)}</Text>
                                </View>
                            </TouchableOpacity>
                        ))}
                    </View>
                )}
            </ScrollView>
        </>
    );

    // Render Detail View
    const renderDetailView = () => {
        if (!selectedOrder) return null;

        return (
            <ScrollView style={styles.detailScroll}>
                {/* Order Header */}
                <View style={styles.detailHeader}>
                    <View>
                        <Text style={styles.orderNumberLabel}>Order #</Text>
                        <Text style={styles.orderNumber}>{selectedOrder.orderNumber}</Text>
                    </View>
                    <View style={[styles.statusBadgeLarge, { backgroundColor: `${getStatusColor(selectedOrder.status)}20` }]}>
                        <Text style={[styles.statusTextLarge, { color: getStatusColor(selectedOrder.status) }]}>
                            {selectedOrder.status.charAt(0).toUpperCase() + selectedOrder.status.slice(1)}
                        </Text>
                    </View>
                </View>

                <Text style={styles.orderDate}>{formatDate(selectedOrder.createdAt)}</Text>

                {/* Customer Info */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Customer Information</Text>
                    <View style={styles.infoGrid}>
                        <View style={styles.infoRow}>
                            <Text style={styles.infoLabel}>Name:</Text>
                            <Text style={styles.infoValue}>{selectedOrder.customerName}</Text>
                        </View>
                        <View style={styles.infoRow}>
                            <Text style={styles.infoLabel}>Email:</Text>
                            <Text style={styles.infoValue}>{selectedOrder.customerEmail}</Text>
                        </View>
                        {selectedOrder.customerPhone && (
                            <View style={styles.infoRow}>
                                <Text style={styles.infoLabel}>Phone:</Text>
                                <Text style={styles.infoValue}>{selectedOrder.customerPhone}</Text>
                            </View>
                        )}
                    </View>
                </View>

                {/* Order Type */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Order Type</Text>
                    <View style={styles.orderTypeCard}>
                        <MaterialIcons
                            name={selectedOrder.orderType === 'dining' ? 'table-restaurant' :
                                selectedOrder.orderType === 'delivery' ? 'delivery-dining' : 'takeout-dining' as any}
                            size={24}
                            color={COLORS.primary.orange}
                        />
                        <Text style={styles.orderTypeText}>
                            {selectedOrder.orderType.charAt(0).toUpperCase() + selectedOrder.orderType.slice(1)}
                        </Text>
                    </View>
                </View>

                {/* Order Items */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Order Items ({selectedOrder.items.length})</Text>
                    <View style={styles.itemsList}>
                        {selectedOrder.items.map((item, index) => (
                            <View key={index} style={styles.itemRow}>
                                <View style={styles.itemInfo}>
                                    <Text style={styles.itemName}>{item.name}</Text>
                                    <Text style={styles.itemQuantity}>Qty: {item.quantity}</Text>
                                </View>
                                <Text style={styles.itemPrice}>
                                    {formatCurrency(item.price * item.quantity)}
                                </Text>
                            </View>
                        ))}
                    </View>
                </View>

                {/* Order Summary */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Order Summary</Text>
                    <View style={styles.summaryGrid}>
                        <View style={styles.summaryRow}>
                            <Text style={styles.summaryLabel}>Subtotal</Text>
                            <Text style={styles.summaryValue}>{formatCurrency(selectedOrder.totalAmount)}</Text>
                        </View>
                        <View style={styles.summaryRow}>
                            <Text style={styles.summaryLabel}>Tax (15%)</Text>
                            <Text style={styles.summaryValue}>{formatCurrency(selectedOrder.tax)}</Text>
                        </View>
                        {selectedOrder.deliveryFee > 0 && (
                            <View style={styles.summaryRow}>
                                <Text style={styles.summaryLabel}>Delivery Fee</Text>
                                <Text style={styles.summaryValue}>{formatCurrency(selectedOrder.deliveryFee)}</Text>
                            </View>
                        )}
                        <View style={[styles.summaryRow, styles.totalRow]}>
                            <Text style={styles.totalLabel}>Total</Text>
                            <Text style={styles.totalValue}>{formatCurrency(selectedOrder.finalAmount)}</Text>
                        </View>
                    </View>
                </View>

                {/* Status Actions */}
                {user?.role === 'admin' && selectedOrder.status !== 'completed' && selectedOrder.status !== 'cancelled' && (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Update Status</Text>
                        <View style={styles.statusActions}>
                            {selectedOrder.status === 'pending' && (
                                <TouchableOpacity
                                    style={[styles.statusButton, { backgroundColor: COLORS.primary.orange }]}
                                    onPress={() => updateOrderStatus(selectedOrder.id, 'preparing')}
                                    disabled={updatingStatus}
                                >
                                    <MaterialIcons name="check" size={20} color="white" />
                                    <Text style={styles.statusButtonText}>Start Preparing</Text>
                                </TouchableOpacity>
                            )}
                            {selectedOrder.status === 'preparing' && (
                                <TouchableOpacity
                                    style={[styles.statusButton, { backgroundColor: '#10b981' }]}
                                    onPress={() => updateOrderStatus(selectedOrder.id, 'ready')}
                                    disabled={updatingStatus}
                                >
                                    <MaterialIcons name="check-circle" size={20} color="white" />
                                    <Text style={styles.statusButtonText}>Mark as Ready</Text>
                                </TouchableOpacity>
                            )}
                            {selectedOrder.status === 'ready' && (
                                <TouchableOpacity
                                    style={[styles.statusButton, { backgroundColor: '#3b82f6' }]}
                                    onPress={() => updateOrderStatus(selectedOrder.id, 'completed')}
                                    disabled={updatingStatus}
                                >
                                    <MaterialIcons name="done-all" size={20} color="white" />
                                    <Text style={styles.statusButtonText}>Complete Order</Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    </View>
                )}

                {/* Notes */}
                {selectedOrder.notes && (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Notes</Text>
                        <View style={styles.notesContainer}>
                            <Text style={styles.notesText}>{selectedOrder.notes}</Text>
                        </View>
                    </View>
                )}
            </ScrollView>
        );
    };

    // Main Render
    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => {
                    if (mode === 'list') {
                        router.back();
                    } else {
                        setMode('list');
                        setSelectedOrder(null);
                    }
                }}>
                    <MaterialIcons name="arrow-back" size={24} color={COLORS.text.primary} />
                </TouchableOpacity>

                <Text style={styles.headerTitle}>
                    {mode === 'list' ? 'Order Management' : 'Order Details'}
                </Text>

                {mode === 'detail' && selectedOrder && (
                    <TouchableOpacity onPress={() => {
                        // Additional actions if needed
                    }}>
                        <MaterialIcons name="more-vert" size={24} color={COLORS.text.primary} />
                    </TouchableOpacity>
                )}
            </View>

            {/* Content */}
            {mode === 'list' ? renderListView() : renderDetailView()}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.neutral.background,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingTop: Platform.OS === 'ios' ? 60 : 40,
        paddingBottom: 20,
        backgroundColor: COLORS.neutral.surface,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.neutral.border,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: COLORS.text.primary,
    },
    searchContainer: {
        paddingHorizontal: 20,
        paddingTop: 20,
    },
    searchInputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.neutral.surface,
        borderRadius: 12,
        paddingHorizontal: 16,
        height: 48,
        borderWidth: 1,
        borderColor: COLORS.neutral.border,
    },
    searchInput: {
        flex: 1,
        color: COLORS.text.primary,
        fontSize: 16,
        marginLeft: 12,
    },
    filterScroll: {
        paddingHorizontal: 20,
        marginVertical: 16,
    },
    filterButton: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: COLORS.neutral.surface,
        borderWidth: 1,
        borderColor: COLORS.neutral.border,
        marginRight: 8,
    },
    filterButtonActive: {
        backgroundColor: COLORS.primary.orange,
        borderColor: COLORS.primary.orange,
    },
    filterText: {
        color: COLORS.text.secondary,
        fontSize: 14,
        fontWeight: '500',
    },
    filterTextActive: {
        color: '#FFFFFF',
        fontWeight: '600',
    },
    scrollView: {
        flex: 1,
        paddingHorizontal: 20,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 60,
    },
    loadingText: {
        color: COLORS.text.secondary,
        marginTop: 16,
        fontSize: 16,
    },
    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 60,
    },
    emptyStateText: {
        color: COLORS.text.primary,
        fontSize: 18,
        fontWeight: '700',
        marginTop: 16,
    },
    emptyStateSubtext: {
        color: COLORS.text.secondary,
        fontSize: 14,
        marginTop: 4,
        textAlign: 'center',
    },
    ordersList: {
        gap: 12,
        paddingBottom: 20,
    },
    orderCard: {
        backgroundColor: COLORS.neutral.surface,
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: COLORS.neutral.border,
    },
    orderHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    orderNumber: {
        color: COLORS.text.primary,
        fontSize: 16,
        fontWeight: '700',
        marginBottom: 4,
    },
    customerName: {
        color: COLORS.text.secondary,
        fontSize: 14,
        marginBottom: 4,
    },
    orderDate: {
        color: COLORS.text.secondary,
        fontSize: 12,
    },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
    },
    statusText: {
        fontSize: 12,
        fontWeight: '700',
    },
    orderDetails: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 16,
        paddingBottom: 16,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.neutral.border,
    },
    orderType: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    orderTypeText: {
        color: COLORS.text.secondary,
        fontSize: 14,
    },
    itemCount: {
        color: COLORS.text.secondary,
        fontSize: 14,
    },
    orderFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    orderAmount: {
        color: COLORS.primary.orange,
        fontSize: 18,
        fontWeight: '700',
    },
    // Detail View Styles
    detailScroll: {
        flex: 1,
        paddingHorizontal: 20,
        paddingBottom: 40,
    },
    detailHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    orderNumberLabel: {
        color: COLORS.text.secondary,
        fontSize: 14,
        fontWeight: '500',
        marginBottom: 4,
    },
    ordernumber: {
        color: COLORS.text.primary,
        fontSize: 24,
        fontWeight: '800',
    },
    statusBadgeLarge: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
    },
    statusTextLarge: {
        fontSize: 14,
        fontWeight: '700',
    },
    section: {
        marginBottom: 24,
    },
    sectionTitle: {
        color: COLORS.text.primary,
        fontSize: 18,
        fontWeight: '700',
        marginBottom: 16,
    },
    infoGrid: {
        backgroundColor: COLORS.neutral.surface,
        borderRadius: 16,
        padding: 20,
        borderWidth: 1,
        borderColor: COLORS.neutral.border,
    },
    infoRow: {
        marginBottom: 12,
    },
    infoLabel: {
        color: COLORS.text.secondary,
        fontSize: 14,
        fontWeight: '500',
        marginBottom: 4,
    },
    infoValue: {
        color: COLORS.text.primary,
        fontSize: 16,
        fontWeight: '600',
    },
    orderTypeCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.neutral.surface,
        borderRadius: 16,
        padding: 20,
        borderWidth: 1,
        borderColor: COLORS.neutral.border,
        gap: 12,
    },
    itemsList: {
        backgroundColor: COLORS.neutral.surface,
        borderRadius: 16,
        padding: 20,
        borderWidth: 1,
        borderColor: COLORS.neutral.border,
    },
    itemRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.neutral.border,
    },
    itemInfo: {
        flex: 1,
    },
    itemName: {
        color: COLORS.text.primary,
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 4,
    },
    itemQuantity: {
        color: COLORS.text.secondary,
        fontSize: 14,
    },
    itemPrice: {
        color: COLORS.primary.orange,
        fontSize: 16,
        fontWeight: '700',
    },
    summaryGrid: {
        backgroundColor: COLORS.neutral.surface,
        borderRadius: 16,
        padding: 20,
        borderWidth: 1,
        borderColor: COLORS.neutral.border,
    },
    summaryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    summaryLabel: {
        color: COLORS.text.secondary,
        fontSize: 16,
    },
    summaryValue: {
        color: COLORS.text.primary,
        fontSize: 16,
        fontWeight: '600',
    },
    totalRow: {
        paddingTop: 16,
        borderTopWidth: 1,
        borderTopColor: COLORS.neutral.border,
        marginTop: 8,
    },
    totalLabel: {
        color: COLORS.text.primary,
        fontSize: 18,
        fontWeight: '700',
    },
    totalValue: {
        color: COLORS.primary.orange,
        fontSize: 24,
        fontWeight: '800',
    },
    statusActions: {
        gap: 12,
    },
    statusButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 12,
        paddingVertical: 16,
        gap: 8,
    },
    statusButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '700',
    },
    notesContainer: {
        backgroundColor: COLORS.neutral.surface,
        borderRadius: 16,
        padding: 20,
        borderWidth: 1,
        borderColor: COLORS.neutral.border,
    },
    notesText: {
        color: COLORS.text.secondary,
        fontSize: 16,
        lineHeight: 24,
    },
});