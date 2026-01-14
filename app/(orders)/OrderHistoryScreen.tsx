// app/(orders)/OrderHistoryScreen.tsx
import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    SafeAreaView,
    StatusBar,
    Image,
    RefreshControl,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

interface Order {
    id: string;
    orderId: string;
    date: string;
    status: 'delivered' | 'cancelled' | 'refunded' | 'pending';
    items: Array<{
        name: string;
        quantity: number;
        image?: string;
    }>;
    total: number;
    restaurantName: string;
}

export default function OrderHistoryScreen() {
    const router = useRouter();
    const [refreshing, setRefreshing] = useState(false);
    const [orders] = useState<Order[]>([
        {
            id: '1',
            orderId: '#MLAB-789012',
            date: '2024-01-15 19:10',
            status: 'delivered',
            items: [
                { name: 'Spicy Miso Ramen', quantity: 1, image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDcyA0X5UY--bHcq3QxgKuw5z3RSUHwuNEgkgdSlpxZ_2FcK-9I5FZ3iUzzE9tvPSEVkj5Vuez-UdFIwQLcntMcVO903B_aUZ1-36sMxxidHWw8gLd0mf-3SfUrG6Yj3lHVAYQkueYJmirBy2H9rWV__3CDcGJwQW_mD5Si-feJWFf0n1eGoNG-MsRl1eSlLXrE9OeAPKdmYHckqguL_trZor8t48sOO_gNSbC7vUOfA4NXIO1uW_-bW6NpcHjWoAM71288XYOUbr2r' },
                { name: 'Gyoza (6pc)', quantity: 1 },
                { name: 'Green Tea', quantity: 2 },
            ],
            total: 37.09,
            restaurantName: 'MegLab Ramen House',
        },
        {
            id: '2',
            orderId: '#MLAB-789011',
            date: '2024-01-14 12:30',
            status: 'delivered',
            items: [
                { name: 'Tonkotsu Ramen', quantity: 2 },
                { name: 'Edamame', quantity: 1 },
            ],
            total: 28.50,
            restaurantName: 'MegLab Ramen House',
        },
        {
            id: '3',
            orderId: '#MLAB-789010',
            date: '2024-01-13 18:45',
            status: 'cancelled',
            items: [
                { name: 'Vegetable Ramen', quantity: 1 },
                { name: 'Spring Rolls', quantity: 1 },
            ],
            total: 19.99,
            restaurantName: 'MegLab Ramen House',
        },
        {
            id: '4',
            orderId: '#MLAB-789009',
            date: '2024-01-12 20:15',
            status: 'refunded',
            items: [
                { name: 'Chicken Ramen', quantity: 1 },
                { name: 'Dumplings', quantity: 1 },
                { name: 'Soda', quantity: 2 },
            ],
            total: 32.75,
            restaurantName: 'MegLab Ramen House',
        },
        {
            id: '5',
            orderId: '#MLAB-789008',
            date: '2024-01-11 13:20',
            status: 'delivered',
            items: [
                { name: 'Seafood Ramen', quantity: 1 },
                { name: 'Tempura', quantity: 1 },
            ],
            total: 26.80,
            restaurantName: 'MegLab Ramen House',
        },
    ]);

    const handleBack = () => {
        router.back();
    };

    const handleOrderPress = (orderId: string) => {
        router.push({
            pathname: '/(orders)/OrderDetailScreen',
            params: { orderId }
        });
    };

    const handleReorder = (order: Order) => {
        console.log('Reorder:', order.orderId);
        // Add reorder logic here
    };

    const handleRateOrder = (orderId: string) => {
        // Use alert instead of non-existent route
        console.log('Rate order:', orderId);
        // You can implement rating functionality here
    };

    const onRefresh = () => {
        setRefreshing(true);
        setTimeout(() => {
            setRefreshing(false);
        }, 1500);
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'delivered': return '#10b981';
            case 'cancelled': return '#ef4444';
            case 'refunded': return '#6b7280';
            case 'pending': return '#ec7f13';
            default: return '#6b7280';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'delivered': return 'check-circle';
            case 'cancelled': return 'cancel';
            case 'refunded': return 'assignment-return';
            case 'pending': return 'pending';
            default: return 'help';
        }
    };

    const renderOrderItem = (order: Order) => (
        <TouchableOpacity
            key={order.id}
            style={styles.orderCard}
            onPress={() => handleOrderPress(order.orderId)}
            activeOpacity={0.7}
        >
            <View style={styles.orderHeader}>
                <View style={styles.orderInfo}>
                    <Text style={styles.orderId}>{order.orderId}</Text>
                    <Text style={styles.orderDate}>
                        {new Date(order.date).toLocaleDateString()} • {new Date(order.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(order.status) }]}>
                    <MaterialIcons
                        name={getStatusIcon(order.status) as any}
                        size={16}
                        color="white"
                    />
                    <Text style={styles.statusText}>
                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                    </Text>
                </View>
            </View>

            <View style={styles.orderContent}>
                {order.items[0]?.image && (
                    <Image
                        source={{ uri: order.items[0].image }}
                        style={styles.orderImage}
                        resizeMode="cover"
                    />
                )}
                <View style={styles.orderDetails}>
                    <Text style={styles.restaurantName}>{order.restaurantName}</Text>
                    <Text style={styles.itemsText}>
                        {order.items.length} item{order.items.length !== 1 ? 's' : ''} • ${order.total.toFixed(2)}
                    </Text>
                    <View style={styles.itemList}>
                        {order.items.slice(0, 2).map((item, index) => (
                            <Text key={index} style={styles.itemName}>
                                {item.name} ×{item.quantity}
                            </Text>
                        ))}
                        {order.items.length > 2 && (
                            <Text style={styles.moreItemsText}>
                                +{order.items.length - 2} more items
                            </Text>
                        )}
                    </View>
                </View>
            </View>

            <View style={styles.orderActions}>
                <TouchableOpacity
                    style={[styles.actionButton, styles.reorderButton]}
                    onPress={() => handleReorder(order)}
                >
                    <MaterialIcons name="replay" size={16} color="#ec7f13" />
                    <Text style={styles.reorderButtonText}>Reorder</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.actionButton, styles.rateButton]}
                    onPress={() => handleRateOrder(order.orderId)}
                >
                    <MaterialIcons name="star" size={16} color="#fbbf24" />
                    <Text style={styles.rateButtonText}>Rate</Text>
                </TouchableOpacity>
            </View>
        </TouchableOpacity>
    );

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
                <Text style={styles.headerTitle}>Order History</Text>
                <View style={styles.headerSpacer} />
            </View>

            <ScrollView
                style={styles.scrollView}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor="#ec7f13"
                        colors={['#ec7f13']}
                    />
                }
            >
                {orders.length === 0 ? (
                    <View style={styles.emptyState}>
                        <MaterialIcons name="receipt-long" size={80} color="#4b5563" />
                        <Text style={styles.emptyStateTitle}>No Orders Yet</Text>
                        <Text style={styles.emptyStateText}>
                            Your order history will appear here once you place an order.
                        </Text>
                        <TouchableOpacity
                            style={styles.browseButton}
                            onPress={() => router.push('/(user)/HomeScreen')}
                        >
                            <MaterialIcons name="restaurant" size={20} color="white" />
                            <Text style={styles.browseButtonText}>Browse Menu</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    <>
                        <View style={styles.statsContainer}>
                            <View style={styles.statCard}>
                                <Text style={styles.statNumber}>{orders.filter(o => o.status === 'delivered').length}</Text>
                                <Text style={styles.statLabel}>Completed</Text>
                            </View>
                            <View style={styles.statCard}>
                                <Text style={styles.statNumber}>{orders.filter(o => o.status === 'pending').length}</Text>
                                <Text style={styles.statLabel}>Pending</Text>
                            </View>
                            <View style={styles.statCard}>
                                <Text style={styles.statNumber}>${orders.reduce((sum, order) => sum + order.total, 0).toFixed(2)}</Text>
                                <Text style={styles.statLabel}>Total Spent</Text>
                            </View>
                        </View>

                        <Text style={styles.sectionTitle}>Recent Orders</Text>
                        <View style={styles.ordersList}>
                            {orders.map(renderOrderItem)}
                        </View>

                        <Text style={styles.footerText}>
                            Showing {orders.length} of {orders.length} orders
                        </Text>
                    </>
                )}

                <View style={styles.bottomSpacer} />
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
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: 16,
        paddingTop: 16,
        paddingBottom: 20,
    },
    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 80,
        paddingHorizontal: 20,
    },
    emptyStateTitle: {
        color: 'white',
        fontSize: 20,
        fontWeight: '700',
        marginTop: 16,
        marginBottom: 8,
    },
    emptyStateText: {
        color: '#9ca3af',
        fontSize: 14,
        textAlign: 'center',
        lineHeight: 20,
        marginBottom: 24,
    },
    browseButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        backgroundColor: '#ec7f13',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 12,
    },
    browseButtonText: {
        color: 'white',
        fontSize: 14,
        fontWeight: '700',
    },
    statsContainer: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 20,
    },
    statCard: {
        flex: 1,
        backgroundColor: '#2a2016',
        borderRadius: 12,
        padding: 16,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    statNumber: {
        color: 'white',
        fontSize: 24,
        fontWeight: '800',
        marginBottom: 4,
    },
    statLabel: {
        color: '#9ca3af',
        fontSize: 12,
        fontWeight: '500',
    },
    sectionTitle: {
        color: 'white',
        fontSize: 18,
        fontWeight: '700',
        marginBottom: 12,
    },
    ordersList: {
        gap: 12,
        marginBottom: 16,
    },
    orderCard: {
        backgroundColor: '#2a2016',
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    orderHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    orderInfo: {
        flex: 1,
    },
    orderId: {
        color: 'white',
        fontSize: 16,
        fontWeight: '700',
        marginBottom: 2,
    },
    orderDate: {
        color: '#9ca3af',
        fontSize: 12,
        fontWeight: '400',
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
    },
    statusText: {
        color: 'white',
        fontSize: 12,
        fontWeight: '600',
    },
    orderContent: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 16,
    },
    orderImage: {
        width: 60,
        height: 60,
        borderRadius: 8,
    },
    orderDetails: {
        flex: 1,
    },
    restaurantName: {
        color: 'white',
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 4,
    },
    itemsText: {
        color: '#9ca3af',
        fontSize: 12,
        fontWeight: '500',
        marginBottom: 8,
    },
    itemList: {
        gap: 4,
    },
    itemName: {
        color: '#d1d5db',
        fontSize: 12,
        fontWeight: '400',
    },
    moreItemsText: {
        color: '#ec7f13',
        fontSize: 12,
        fontWeight: '500',
        fontStyle: 'italic',
    },
    orderActions: {
        flexDirection: 'row',
        gap: 8,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255, 255, 255, 0.1)',
        paddingTop: 12,
    },
    actionButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        paddingVertical: 8,
        borderRadius: 8,
    },
    reorderButton: {
        backgroundColor: 'rgba(236, 127, 19, 0.1)',
        borderWidth: 1,
        borderColor: 'rgba(236, 127, 19, 0.3)',
    },
    rateButton: {
        backgroundColor: 'rgba(251, 191, 36, 0.1)',
        borderWidth: 1,
        borderColor: 'rgba(251, 191, 36, 0.3)',
    },
    reorderButtonText: {
        color: '#ec7f13',
        fontSize: 12,
        fontWeight: '600',
    },
    rateButtonText: {
        color: '#fbbf24',
        fontSize: 12,
        fontWeight: '600',
    },
    footerText: {
        color: '#9ca3af',
        fontSize: 12,
        textAlign: 'center',
        marginTop: 8,
    },
    bottomSpacer: {
        height: 20,
    },
});