// app/(orders)/OrderHistoryScreen.tsx
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    RefreshControl,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { useAuthContext } from '../../src/context/AuthContext';
import { useOrders } from '../../src/hooks/useOrders';

export default function OrderHistoryScreen() {
    const router = useRouter();
    const { user } = useAuthContext();
    const { orders, loading, refresh } = useOrders();
    const [refreshing, setRefreshing] = useState(false);

    // Filter to only this user's orders
    const myOrders = orders.filter(o => o.userId === user?.uid);

    const onRefresh = async () => {
        setRefreshing(true);
        await refresh();
        setRefreshing(false);
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'delivered':
            case 'completed': return '#10b981';
            case 'cancelled': return '#ef4444';
            case 'pending': return '#ec7f13';
            case 'preparing':
            case 'cooking': return '#ec7f13';
            case 'ready': return '#3b82f6';
            case 'on_the_way': return '#8b5cf6';
            default: return '#6b7280';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'delivered':
            case 'completed': return 'check-circle';
            case 'cancelled': return 'cancel';
            case 'pending': return 'pending';
            case 'preparing':
            case 'cooking': return 'restaurant';
            case 'ready': return 'local-shipping';
            case 'on_the_way': return 'delivery-dining';
            default: return 'help';
        }
    };

    const formatCurrency = (amount: number) =>
        new Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR' }).format(amount);

    const formatDate = (date: any) => {
        const d = date?.toDate ? date.toDate() : new Date(date);
        return `${d.toLocaleDateString()} • ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    };

    if (loading && !refreshing) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
                        <MaterialIcons name="arrow-back" size={24} color="white" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Order History</Text>
                    <View style={styles.headerSpacer} />
                </View>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#ec7f13" />
                    <Text style={styles.loadingText}>Loading your orders...</Text>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#221910" />

            <View style={styles.header}>
                <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
                    <MaterialIcons name="arrow-back" size={24} color="white" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Order History</Text>
                <View style={styles.headerSpacer} />
            </View>

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#ec7f13" colors={['#ec7f13']} />
                }
            >
                {myOrders.length === 0 ? (
                    <View style={styles.emptyState}>
                        <MaterialIcons name="receipt-long" size={80} color="#4b5563" />
                        <Text style={styles.emptyStateTitle}>No Orders Yet</Text>
                        <Text style={styles.emptyStateText}>Your order history will appear here once you place an order.</Text>
                        <TouchableOpacity style={styles.browseButton} onPress={() => router.replace('/(user)/HomeTabs' as any)}>
                            <MaterialIcons name="restaurant" size={20} color="white" />
                            <Text style={styles.browseButtonText}>Browse Menu</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    <>
                        {/* Stats */}
                        <View style={styles.statsContainer}>
                            <View style={styles.statCard}>
                                <Text style={styles.statNumber}>
                                    {myOrders.filter(o => ['delivered', 'completed'].includes(o.status)).length}
                                </Text>
                                <Text style={styles.statLabel}>Completed</Text>
                            </View>
                            <View style={styles.statCard}>
                                <Text style={styles.statNumber}>
                                    {myOrders.filter(o => ['pending', 'preparing', 'ready', 'on_the_way'].includes(o.status)).length}
                                </Text>
                                <Text style={styles.statLabel}>Active</Text>
                            </View>
                            <View style={styles.statCard}>
                                <Text style={styles.statNumber}>
                                    {formatCurrency(myOrders.reduce((sum, o) => sum + (o.total || 0), 0))}
                                </Text>
                                <Text style={styles.statLabel}>Total Spent</Text>
                            </View>
                        </View>

                        <Text style={styles.sectionTitle}>Recent Orders</Text>

                        <View style={styles.ordersList}>
                            {myOrders.map((order) => (
                                <TouchableOpacity
                                    key={order.id}
                                    style={styles.orderCard}
                                    onPress={() => router.push({ pathname: '/(orders)/OrderDetailScreen', params: { id: order.id } })}
                                >
                                    <View style={styles.orderHeader}>
                                        <View style={styles.orderInfo}>
                                            <Text style={styles.orderId}>{order.orderNumber}</Text>
                                            <Text style={styles.orderDate}>{formatDate(order.createdAt)}</Text>
                                        </View>
                                        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(order.status) }]}>
                                            <MaterialIcons name={getStatusIcon(order.status) as any} size={16} color="white" />
                                            <Text style={styles.statusText}>
                                                {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                                            </Text>
                                        </View>
                                    </View>

                                    <View style={styles.orderContent}>
                                        <View style={styles.orderDetails}>
                                            <Text style={styles.restaurantName}>MegLab Restaurant</Text>
                                            <Text style={styles.itemsText}>
                                                {order.items?.length || 0} item{(order.items?.length || 0) !== 1 ? 's' : ''} • {formatCurrency(order.total || 0)}
                                            </Text>
                                            <View style={styles.itemList}>
                                                {order.items?.slice(0, 2).map((item, index) => (
                                                    <Text key={index} style={styles.itemName}>
                                                        {item.name} ×{item.quantity}
                                                    </Text>
                                                ))}
                                                {(order.items?.length || 0) > 2 && (
                                                    <Text style={styles.moreItemsText}>
                                                        +{(order.items?.length || 0) - 2} more items
                                                    </Text>
                                                )}
                                            </View>
                                        </View>
                                    </View>

                                    <View style={styles.orderActions}>
                                        {['delivered', 'completed'].includes(order.status) && (
                                            <TouchableOpacity style={[styles.actionButton, styles.reorderButton]}>
                                                <MaterialIcons name="replay" size={16} color="#ec7f13" />
                                                <Text style={styles.reorderButtonText}>Reorder</Text>
                                            </TouchableOpacity>
                                        )}
                                        {(order.status as string) === 'on_the_way' && (
                                            <TouchableOpacity
                                                style={[styles.actionButton, styles.trackButton]}
                                                onPress={() => router.push({ pathname: '/(orders)/TrackOrderScreen', params: { id: order.id } })}
                                            >
                                                <MaterialIcons name="gps-fixed" size={16} color="#3b82f6" />
                                                <Text style={styles.trackButtonText}>Track</Text>
                                            </TouchableOpacity>
                                        )}
                                    </View>
                                </TouchableOpacity>
                            ))}
                        </View>

                        <Text style={styles.footerText}>Showing {myOrders.length} order{myOrders.length !== 1 ? 's' : ''}</Text>
                    </>
                )}
                <View style={{ height: 20 }} />
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#221910' },
    header: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12,
        borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.1)',
    },
    backButton: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
    headerTitle: { color: 'white', fontSize: 18, fontWeight: '700', flex: 1, textAlign: 'center' },
    headerSpacer: { width: 40 },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    loadingText: { color: '#ec7f13', marginTop: 16, fontSize: 16 },
    scrollView: { flex: 1 },
    scrollContent: { paddingHorizontal: 16, paddingTop: 16 },
    emptyState: { alignItems: 'center', justifyContent: 'center', paddingVertical: 80, paddingHorizontal: 20 },
    emptyStateTitle: { color: 'white', fontSize: 20, fontWeight: '700', marginTop: 16, marginBottom: 8 },
    emptyStateText: { color: '#9ca3af', fontSize: 14, textAlign: 'center', lineHeight: 20, marginBottom: 24 },
    browseButton: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        gap: 8, backgroundColor: '#ec7f13', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12,
    },
    browseButtonText: { color: 'white', fontSize: 14, fontWeight: '700' },
    statsContainer: { flexDirection: 'row', gap: 12, marginBottom: 20 },
    statCard: {
        flex: 1, backgroundColor: '#2a2016', borderRadius: 12, padding: 16, alignItems: 'center',
        borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
    },
    statNumber: { color: 'white', fontSize: 18, fontWeight: '800', marginBottom: 4 },
    statLabel: { color: '#9ca3af', fontSize: 12, fontWeight: '500' },
    sectionTitle: { color: 'white', fontSize: 18, fontWeight: '700', marginBottom: 12 },
    ordersList: { gap: 12, marginBottom: 16 },
    orderCard: {
        backgroundColor: '#2a2016', borderRadius: 16, padding: 16,
        borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
    },
    orderHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
    orderInfo: { flex: 1 },
    orderId: { color: 'white', fontSize: 16, fontWeight: '700', marginBottom: 2 },
    orderDate: { color: '#9ca3af', fontSize: 12 },
    statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
    statusText: { color: 'white', fontSize: 12, fontWeight: '600' },
    orderContent: { flexDirection: 'row', gap: 12, marginBottom: 16 },
    orderDetails: { flex: 1 },
    restaurantName: { color: 'white', fontSize: 14, fontWeight: '600', marginBottom: 4 },
    itemsText: { color: '#9ca3af', fontSize: 12, fontWeight: '500', marginBottom: 8 },
    itemList: { gap: 4 },
    itemName: { color: '#d1d5db', fontSize: 12 },
    moreItemsText: { color: '#ec7f13', fontSize: 12, fontWeight: '500', fontStyle: 'italic' },
    orderActions: {
        flexDirection: 'row', gap: 8, borderTopWidth: 1,
        borderTopColor: 'rgba(255,255,255,0.1)', paddingTop: 12,
    },
    actionButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 8, borderRadius: 8 },
    reorderButton: { backgroundColor: 'rgba(236,127,19,0.1)', borderWidth: 1, borderColor: 'rgba(236,127,19,0.3)' },
    trackButton: { backgroundColor: 'rgba(59,130,246,0.1)', borderWidth: 1, borderColor: 'rgba(59,130,246,0.3)' },
    reorderButtonText: { color: '#ec7f13', fontSize: 12, fontWeight: '600' },
    trackButtonText: { color: '#3b82f6', fontSize: 12, fontWeight: '600' },
    footerText: { color: '#9ca3af', fontSize: 12, textAlign: 'center', marginTop: 8 },
});