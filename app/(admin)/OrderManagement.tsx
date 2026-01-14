// app/(admin)/OrderManagement.tsx - Simplified working version
import React, { useState, useEffect } from 'react';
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
} from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { collection, query, getDocs, orderBy, where } from 'firebase/firestore';
import { db } from '../../src/config/firebase';
import { useAuth } from '../../src/context/AuthContext';

interface OrderItem {
    id: string;
    name: string;
    quantity: number;
    price: number;
}

interface Order {
    id: string;
    orderNumber: string;
    customerName: string;
    customerEmail: string;
    items: OrderItem[];
    totalAmount: number;
    finalAmount: number;
    status: 'pending' | 'preparing' | 'ready' | 'completed' | 'cancelled';
    orderType: 'dining' | 'delivery' | 'takeaway';
    createdAt: any;
    address?: any;
    paymentMethod?: string;
}

export default function OrderManagementScreen() {
    const router = useRouter();
    const { userData } = useAuth();
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('all');

    useEffect(() => {
        if (userData?.role === 'admin') {
            loadOrders();
        }
    }, [userData]);

    const loadOrders = async () => {
        try {
            setLoading(true);
            const ordersRef = collection(db, 'orders');
            const q = query(ordersRef, orderBy('createdAt', 'desc'));
            const snapshot = await getDocs(q);

            const ordersData: Order[] = [];
            snapshot.forEach(doc => {
                const data = doc.data();
                ordersData.push({
                    id: doc.id,
                    orderNumber: data.orderNumber || `ORD${doc.id.substring(0, 4).toUpperCase()}`,
                    customerName: data.userName || 'Customer',
                    customerEmail: data.userEmail || '',
                    items: data.items || [],
                    totalAmount: data.totalAmount || 0,
                    finalAmount: data.finalAmount || 0,
                    status: data.status || 'pending',
                    orderType: data.orderType || 'dining',
                    createdAt: data.createdAt,
                    address: data.address,
                    paymentMethod: data.paymentMethod,
                });
            });

            setOrders(ordersData);
        } catch (error) {
            console.error('Error loading orders:', error);
            Alert.alert('Error', 'Failed to load orders');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const filteredOrders = orders.filter(order => {
        const matchesSearch = searchQuery === '' ||
            order.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            order.orderNumber.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const onRefresh = () => {
        setRefreshing(true);
        loadOrders();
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
            day: 'numeric',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const handleViewOrder = (orderId: string) => {
        router.push({
            pathname: '/(admin)/OrderDetails',
            params: { orderId }
        });
    };

    if (!userData || userData.role !== 'admin') {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.accessDeniedContainer}>
                    <MaterialIcons name="admin-panel-settings" size={64} color="#ec7f13" />
                    <Text style={styles.accessDeniedTitle}>Admin Access Required</Text>
                    <Text style={styles.accessDeniedText}>
                        You need administrator privileges to access order management.
                    </Text>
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
                <Text style={styles.headerTitle}>Order Management</Text>
                <View style={{ width: 40 }} />
            </View>

            {/* Search Bar */}
            <View style={styles.searchContainer}>
                <View style={styles.searchInputContainer}>
                    <MaterialIcons name="search" size={20} color="#b9ab9d" />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search orders..."
                        placeholderTextColor="#666"
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                </View>
            </View>

            {/* Status Filters */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
                {['all', 'pending', 'preparing', 'ready', 'completed'].map(status => (
                    <TouchableOpacity
                        key={status}
                        style={[styles.filterButton, statusFilter === status && styles.filterButtonActive]}
                        onPress={() => setStatusFilter(status)}
                    >
                        <Text style={[styles.filterText, statusFilter === status && styles.filterTextActive]}>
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
                        onRefresh={onRefresh}
                        tintColor="#ec7f13"
                        colors={['#ec7f13']}
                    />
                }
            >
                {loading ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color="#ec7f13" />
                        <Text style={styles.loadingText}>Loading orders...</Text>
                    </View>
                ) : filteredOrders.length === 0 ? (
                    <View style={styles.emptyState}>
                        <MaterialIcons name="receipt-long" size={48} color="#666" />
                        <Text style={styles.emptyStateText}>No orders found</Text>
                        <Text style={styles.emptyStateSubtext}>
                            {searchQuery || statusFilter !== 'all'
                                ? 'Try changing your filters or search'
                                : 'No orders have been placed yet'}
                        </Text>
                    </View>
                ) : (
                    <View style={styles.ordersList}>
                        {filteredOrders.map(order => (
                            <TouchableOpacity
                                key={order.id}
                                style={styles.orderCard}
                                onPress={() => handleViewOrder(order.id)}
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
                                            color="#b9ab9d"
                                        />
                                        <Text style={styles.orderTypeText}>
                                            {order.orderType.charAt(0).toUpperCase() + order.orderType.slice(1)}
                                        </Text>
                                    </View>
                                    <Text style={styles.itemCount}>{order.items.length} item{order.items.length !== 1 ? 's' : ''}</Text>
                                </View>

                                <View style={styles.orderFooter}>
                                    <Text style={styles.orderAmount}>{formatCurrency(order.finalAmount)}</Text>
                                </View>
                            </TouchableOpacity>
                        ))}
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
    searchContainer: {
        paddingHorizontal: 20,
        marginBottom: 16,
    },
    searchInputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#2A221B',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    searchInput: {
        flex: 1,
        color: 'white',
        fontSize: 16,
        marginLeft: 12,
        marginRight: 12,
    },
    filterScroll: {
        paddingHorizontal: 20,
        marginBottom: 20,
    },
    filterButton: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: '#2A221B',
        marginRight: 8,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    filterButtonActive: {
        backgroundColor: '#ec7f13',
        borderColor: '#ec7f13',
    },
    filterText: {
        color: '#b9ab9d',
        fontSize: 14,
        fontWeight: '600',
    },
    filterTextActive: {
        color: 'white',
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
        color: '#ec7f13',
        marginTop: 16,
        fontSize: 16,
    },
    emptyState: {
        alignItems: 'center',
        padding: 60,
        borderRadius: 16,
        backgroundColor: '#2A221B',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.05)',
        marginTop: 40,
    },
    emptyStateText: {
        color: '#b9ab9d',
        fontSize: 18,
        fontWeight: '600',
        marginTop: 16,
        marginBottom: 8,
    },
    emptyStateSubtext: {
        color: '#666',
        fontSize: 14,
        textAlign: 'center',
        lineHeight: 20,
    },
    ordersList: {
        gap: 12,
        paddingBottom: 20,
    },
    orderCard: {
        backgroundColor: '#2A221B',
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.05)',
    },
    orderHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    orderNumber: {
        color: 'white',
        fontSize: 16,
        fontWeight: '700',
        marginBottom: 4,
    },
    customerName: {
        color: '#b9ab9d',
        fontSize: 14,
        marginBottom: 4,
    },
    orderDate: {
        color: '#666',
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
        borderBottomColor: 'rgba(255,255,255,0.05)',
    },
    orderType: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    orderTypeText: {
        color: '#b9ab9d',
        fontSize: 14,
    },
    itemCount: {
        color: '#b9ab9d',
        fontSize: 14,
    },
    orderFooter: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    orderAmount: {
        color: 'white',
        fontSize: 18,
        fontWeight: '700',
    },
    accessDeniedContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    accessDeniedTitle: {
        color: 'white',
        fontSize: 24,
        fontWeight: 'bold',
        marginTop: 20,
    },
    accessDeniedText: {
        color: '#b9ab9d',
        fontSize: 16,
        textAlign: 'center',
        marginTop: 10,
        marginBottom: 30,
    },
    backButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
    },
});