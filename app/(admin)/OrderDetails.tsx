// app/(admin)/OrderDetails.tsx - Simple working version
import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    SafeAreaView,
    ActivityIndicator,
    Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '../../src/config/firebase';
import { useAuth } from '../../src/context/AuthContext';

interface OrderItem {
    id: string;
    name: string;
    quantity: number;
    price: number;
    notes?: string;
}

interface Order {
    id: string;
    orderNumber: string;
    customerName: string;
    customerEmail: string;
    customerPhone?: string;
    items: OrderItem[];
    totalAmount: number;
    tax: number;
    deliveryFee: number;
    finalAmount: number;
    status: string;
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

export default function OrderDetailsScreen() {
    const router = useRouter();
    const params = useLocalSearchParams();
    const orderId = params.orderId as string;
    const { userData } = useAuth();

    const [order, setOrder] = useState<Order | null>(null);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);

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

            const orderRef = doc(db, 'orders', orderId);
            const orderDoc = await getDoc(orderRef);

            if (!orderDoc.exists()) {
                Alert.alert('Error', 'Order not found');
                router.back();
                return;
            }

            const data = orderDoc.data();
            setOrder({
                id: orderDoc.id,
                orderNumber: data.orderNumber || `ORD${orderDoc.id.substring(0, 4).toUpperCase()}`,
                customerName: data.userName || 'Customer',
                customerEmail: data.userEmail || '',
                customerPhone: data.userPhone || '',
                items: data.items || [],
                totalAmount: data.totalAmount || 0,
                tax: data.tax || 0,
                deliveryFee: data.deliveryFee || 0,
                finalAmount: data.finalAmount || 0,
                status: data.status || 'pending',
                orderType: data.orderType || 'dining',
                createdAt: data.createdAt,
                address: data.address,
                paymentMethod: data.paymentMethod,
                notes: data.notes,
            });
        } catch (error) {
            console.error('Error loading order details:', error);
            Alert.alert('Error', 'Failed to load order details');
        } finally {
            setLoading(false);
        }
    };

    const updateOrderStatus = async (newStatus: string) => {
        if (!userData || userData.role !== 'admin') {
            Alert.alert('Access Denied', 'Only admins can update orders');
            return;
        }

        try {
            setUpdating(true);
            const orderRef = doc(db, 'orders', orderId);
            await updateDoc(orderRef, {
                status: newStatus,
                updatedAt: new Date().toISOString(),
            });

            setOrder(prev => prev ? { ...prev, status: newStatus } : null);
            Alert.alert('Success', `Order status updated to ${newStatus}`);
        } catch (error) {
            console.error('Error updating order:', error);
            Alert.alert('Error', 'Failed to update order status');
        } finally {
            setUpdating(false);
        }
    };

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
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    if (loading) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#ec7f13" />
                    <Text style={styles.loadingText}>Loading order details...</Text>
                </View>
            </SafeAreaView>
        );
    }

    if (!order) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.errorContainer}>
                    <MaterialIcons name="error" size={48} color="#ef4444" />
                    <Text style={styles.errorText}>Order not found</Text>
                    <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
                        <Text style={styles.backButtonText}>Go Back</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <MaterialIcons name="arrow-back" size={24} color="white" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Order Details</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView style={styles.scrollView}>
                {/* Order Header */}
                <View style={styles.orderHeader}>
                    <View style={styles.orderNumberContainer}>
                        <Text style={styles.orderNumberLabel}>Order #</Text>
                        <Text style={styles.orderNumber}>{order.orderNumber}</Text>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: `${getStatusColor(order.status)}20` }]}>
                        <Text style={[styles.statusText, { color: getStatusColor(order.status) }]}>
                            {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                        </Text>
                    </View>
                </View>

                <Text style={styles.orderDate}>{formatDate(order.createdAt)}</Text>

                {/* Customer Info */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Customer Information</Text>
                    <View style={styles.infoGrid}>
                        <View style={styles.infoRow}>
                            <Text style={styles.infoLabel}>Name:</Text>
                            <Text style={styles.infoValue}>{order.customerName}</Text>
                        </View>
                        <View style={styles.infoRow}>
                            <Text style={styles.infoLabel}>Email:</Text>
                            <Text style={styles.infoValue}>{order.customerEmail}</Text>
                        </View>
                        {order.customerPhone && (
                            <View style={styles.infoRow}>
                                <Text style={styles.infoLabel}>Phone:</Text>
                                <Text style={styles.infoValue}>{order.customerPhone}</Text>
                            </View>
                        )}
                    </View>
                </View>

                {/* Order Type */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Order Type</Text>
                    <View style={styles.orderTypeCard}>
                        <MaterialIcons
                            name={order.orderType === 'dining' ? 'table-restaurant' :
                                order.orderType === 'delivery' ? 'delivery-dining' : 'takeout-dining' as any}
                            size={24}
                            color="#ec7f13"
                        />
                        <Text style={styles.orderTypeText}>
                            {order.orderType.charAt(0).toUpperCase() + order.orderType.slice(1)}
                        </Text>
                    </View>
                </View>

                {/* Order Items */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Order Items ({order.items.length})</Text>
                    <View style={styles.itemsList}>
                        {order.items.map((item, index) => (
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
                            <Text style={styles.summaryValue}>{formatCurrency(order.totalAmount)}</Text>
                        </View>
                        <View style={styles.summaryRow}>
                            <Text style={styles.summaryLabel}>Tax (15%)</Text>
                            <Text style={styles.summaryValue}>{formatCurrency(order.tax)}</Text>
                        </View>
                        {order.deliveryFee > 0 && (
                            <View style={styles.summaryRow}>
                                <Text style={styles.summaryLabel}>Delivery Fee</Text>
                                <Text style={styles.summaryValue}>{formatCurrency(order.deliveryFee)}</Text>
                            </View>
                        )}
                        <View style={[styles.summaryRow, styles.totalRow]}>
                            <Text style={styles.totalLabel}>Total</Text>
                            <Text style={styles.totalValue}>{formatCurrency(order.finalAmount)}</Text>
                        </View>
                    </View>
                </View>

                {/* Status Actions */}
                {userData?.role === 'admin' && order.status !== 'completed' && order.status !== 'cancelled' && (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Update Status</Text>
                        <View style={styles.statusActions}>
                            {order.status === 'pending' && (
                                <TouchableOpacity
                                    style={[styles.statusButton, { backgroundColor: '#ec7f13' }]}
                                    onPress={() => updateOrderStatus('preparing')}
                                    disabled={updating}
                                >
                                    <MaterialIcons name="check" size={20} color="white" />
                                    <Text style={styles.statusButtonText}>Start Preparing</Text>
                                </TouchableOpacity>
                            )}
                            {order.status === 'preparing' && (
                                <TouchableOpacity
                                    style={[styles.statusButton, { backgroundColor: '#10b981' }]}
                                    onPress={() => updateOrderStatus('ready')}
                                    disabled={updating}
                                >
                                    <MaterialIcons name="check-circle" size={20} color="white" />
                                    <Text style={styles.statusButtonText}>Mark as Ready</Text>
                                </TouchableOpacity>
                            )}
                            {order.status === 'ready' && (
                                <TouchableOpacity
                                    style={[styles.statusButton, { backgroundColor: '#3b82f6' }]}
                                    onPress={() => updateOrderStatus('completed')}
                                    disabled={updating}
                                >
                                    <MaterialIcons name="done-all" size={20} color="white" />
                                    <Text style={styles.statusButtonText}>Complete Order</Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    </View>
                )}

                {/* Notes */}
                {order.notes && (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Notes</Text>
                        <View style={styles.notesContainer}>
                            <Text style={styles.notesText}>{order.notes}</Text>
                        </View>
                    </View>
                )}
            </ScrollView>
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
        paddingHorizontal: 20,
        paddingTop: 60,
        paddingBottom: 20,
        backgroundColor: '#221910',
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        color: 'white',
        fontSize: 20,
        fontWeight: '700',
    },
    scrollView: {
        flex: 1,
        paddingHorizontal: 20,
        paddingBottom: 40,
    },
    orderHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    orderNumberContainer: {
        flex: 1,
    },
    orderNumberLabel: {
        color: '#b9ab9d',
        fontSize: 14,
        fontWeight: '500',
        marginBottom: 4,
    },
    orderNumber: {
        color: 'white',
        fontSize: 24,
        fontWeight: '800',
    },
    orderDate: {
        color: '#b9ab9d',
        fontSize: 14,
        marginBottom: 24,
    },
    statusBadge: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
    },
    statusText: {
        fontSize: 14,
        fontWeight: '700',
    },
    section: {
        marginBottom: 24,
    },
    sectionTitle: {
        color: 'white',
        fontSize: 18,
        fontWeight: '700',
        marginBottom: 16,
    },
    infoGrid: {
        backgroundColor: '#2A221B',
        borderRadius: 16,
        padding: 20,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.05)',
    },
    infoRow: {
        marginBottom: 12,
    },
    infoLabel: {
        color: '#b9ab9d',
        fontSize: 14,
        fontWeight: '500',
        marginBottom: 4,
    },
    infoValue: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
    },
    orderTypeCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#2A221B',
        borderRadius: 16,
        padding: 20,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.05)',
        gap: 12,
    },
    orderTypeText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '700',
    },
    itemsList: {
        backgroundColor: '#2A221B',
        borderRadius: 16,
        padding: 20,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.05)',
    },
    itemRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255,255,255,0.05)',
    },
    itemInfo: {
        flex: 1,
    },
    itemName: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 4,
    },
    itemQuantity: {
        color: '#b9ab9d',
        fontSize: 14,
    },
    itemPrice: {
        color: '#ec7f13',
        fontSize: 16,
        fontWeight: '700',
    },
    summaryGrid: {
        backgroundColor: '#2A221B',
        borderRadius: 16,
        padding: 20,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.05)',
    },
    summaryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    summaryLabel: {
        color: '#b9ab9d',
        fontSize: 16,
    },
    summaryValue: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
    },
    totalRow: {
        paddingTop: 16,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255,255,255,0.1)',
        marginTop: 8,
    },
    totalLabel: {
        color: 'white',
        fontSize: 18,
        fontWeight: '700',
    },
    totalValue: {
        color: '#ec7f13',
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
        color: 'white',
        fontSize: 16,
        fontWeight: '700',
    },
    notesContainer: {
        backgroundColor: '#2A221B',
        borderRadius: 16,
        padding: 20,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.05)',
    },
    notesText: {
        color: '#b9ab9d',
        fontSize: 16,
        lineHeight: 24,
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
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    errorText: {
        color: '#ef4444',
        fontSize: 18,
        fontWeight: '700',
        marginTop: 16,
        marginBottom: 16,
    },
    backButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
    },
});