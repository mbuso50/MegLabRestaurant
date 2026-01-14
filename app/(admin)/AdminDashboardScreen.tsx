import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    SafeAreaView,
    Image,
    Dimensions,
    Alert,
    Platform,
    RefreshControl,
    ActivityIndicator
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../src/context/AuthContext';
import { MaterialIcons } from '@expo/vector-icons';
import { collection, query, where, getDocs, orderBy, Timestamp } from 'firebase/firestore';
import { db } from '../../src/config/firebase';

const { width } = Dimensions.get('window');

interface QuickAction {
    id: number;
    title: string;
    icon: string;
    color: string;
    screen: string;
    description: string;
}

interface RecentOrder {
    id: string;
    orderNumber: string;
    customerName: string;
    items: number;
    amount: number;
    status: string;
    statusColor: string;
    type: 'dining' | 'delivery' | 'takeaway';
    time: string;
    timestamp?: Timestamp;
}

interface DailyStats {
    revenue: number;
    activeOrders: number;
    totalCustomers: number;
    avgPrepTime: number;
    popularDish: string;
}

export default function AdminDashboardScreen() {
    const router = useRouter();
    const { user, userData, logout } = useAuth();
    const [stats, setStats] = useState<DailyStats>({
        revenue: 0,
        activeOrders: 0,
        totalCustomers: 0,
        avgPrepTime: 22,
        popularDish: 'Bunny Chow'
    });
    const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        loadDashboardData();
    }, []);

    const loadDashboardData = async () => {
        try {
            setLoading(true);

            // Calculate start of today for Firestore query
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const todayTimestamp = Timestamp.fromDate(today);

            // Fetch real orders from Firestore
            const ordersRef = collection(db, 'orders');

            // Query for active orders
            const activeStatuses = ['pending', 'preparing', 'cooking', 'ready'];
            const ordersQuery = query(
                ordersRef,
                where('status', 'in', activeStatuses),
                orderBy('createdAt', 'desc')
            );
            const ordersSnapshot = await getDocs(ordersQuery);

            // Query for today's orders (for revenue calculation)
            const todayOrdersQuery = query(
                ordersRef,
                where('createdAt', '>=', todayTimestamp),
                where('status', 'in', ['completed', 'delivered', 'ready'])
            );
            const todaySnapshot = await getDocs(todayOrdersQuery);

            // Process orders
            const orders: RecentOrder[] = [];
            let todayRevenue = 0;
            let totalCustomersToday = new Set<string>();

            // Process today's orders for revenue and customers
            todaySnapshot.forEach(doc => {
                const data = doc.data();
                todayRevenue += data.finalAmount || data.totalAmount || 0;
                if (data.userId) {
                    totalCustomersToday.add(data.userId);
                }
            });

            // Process active orders for display
            ordersSnapshot.forEach(doc => {
                const data = doc.data();
                orders.push({
                    id: doc.id,
                    orderNumber: data.orderNumber || `ORD${doc.id.substring(0, 4).toUpperCase()}`,
                    customerName: data.userName?.split(' ')[0] ||
                        data.customerName?.split(' ')[0] ||
                        'Customer',
                    items: data.items?.length || data.totalItems || 0,
                    amount: data.finalAmount || data.totalAmount || 0,
                    status: data.status || 'pending',
                    statusColor: getStatusColor(data.status),
                    type: data.orderType || data.type || 'dining',
                    time: formatTime(data.createdAt),
                    timestamp: data.createdAt
                });
            });

            setRecentOrders(orders.slice(0, 5));

            // Update stats
            setStats(prev => ({
                ...prev,
                revenue: todayRevenue,
                activeOrders: orders.length,
                totalCustomers: totalCustomersToday.size,
            }));

        } catch (error: any) {
            console.error('Error loading dashboard data:', error);
            Alert.alert(
                'Error',
                `Failed to load dashboard data: ${error.message || 'Please try again'}`
            );

            // Set fallback data for demo
            setStats(prev => ({
                ...prev,
                revenue: 5420.75,
                activeOrders: 8,
                totalCustomers: 127,
            }));

            // Set sample orders for demo
            setRecentOrders(getSampleOrders());
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const getSampleOrders = (): RecentOrder[] => {
        return [
            {
                id: '1',
                orderNumber: 'ORD1234',
                customerName: 'Thabo',
                items: 3,
                amount: 350.99,
                status: 'preparing',
                statusColor: getStatusColor('preparing'),
                type: 'dining',
                time: '5m ago'
            },
            {
                id: '2',
                orderNumber: 'ORD1235',
                customerName: 'Nomsa',
                items: 2,
                amount: 245.50,
                status: 'ready',
                statusColor: getStatusColor('ready'),
                type: 'delivery',
                time: '12m ago'
            },
            {
                id: '3',
                orderNumber: 'ORD1236',
                customerName: 'James',
                items: 1,
                amount: 125.00,
                status: 'pending',
                statusColor: getStatusColor('pending'),
                type: 'takeaway',
                time: '15m ago'
            }
        ];
    };

    const getStatusColor = (status: string): string => {
        switch (status?.toLowerCase()) {
            case 'pending': return '#f59e0b'; // Amber
            case 'preparing':
            case 'cooking': return '#ec7f13'; // Orange
            case 'ready': return '#10b981'; // Green
            case 'completed':
            case 'delivered': return '#10b981'; // Green
            case 'cancelled': return '#ef4444'; // Red
            default: return '#64748b'; // Gray
        }
    };

    const formatTime = (timestamp: any): string => {
        if (!timestamp) return 'Just now';

        try {
            const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
            const now = new Date();
            const diffMs = now.getTime() - date.getTime();
            const diffMins = Math.floor(diffMs / 60000);

            if (diffMins < 1) return 'Just now';
            if (diffMins < 60) return `${diffMins}m ago`;

            const diffHours = Math.floor(diffMins / 60);
            if (diffHours < 24) return `${diffHours}h ago`;

            return date.toLocaleTimeString('en-ZA', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: true
            });
        } catch (error) {
            return 'Recently';
        }
    };

    const formatCurrency = (amount: number): string => {
        return new Intl.NumberFormat('en-ZA', {
            style: 'currency',
            currency: 'ZAR',
            minimumFractionDigits: 2,
        }).format(amount);
    };

    const handleRefresh = () => {
        setRefreshing(true);
        loadDashboardData();
    };

    const handleLogout = async () => {
        Alert.alert(
            'Logout',
            'Are you sure you want to logout?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Logout',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await logout();
                            router.replace('/(auth)/LoginScreen');
                        } catch (error) {
                            Alert.alert('Error', 'Failed to logout. Please try again.');
                        }
                    }
                }
            ]
        );
    };

    const quickActions: QuickAction[] = [
        {
            id: 1,
            title: 'Manage Menu',
            icon: 'restaurant-menu',
            color: '#ec7f13',
            screen: 'MenuManagement',
            description: 'Add/Edit dishes'
        },
        {
            id: 2,
            title: 'Staff Roster',
            icon: 'groups',
            color: '#3b82f6',
            screen: 'StaffManagement',
            description: 'Manage team schedules'
        },
        {
            id: 3,
            title: 'Sales Reports',
            icon: 'bar-chart',
            color: '#8b5cf6',
            screen: 'Analytics',
            description: 'View business analytics'
        },
        {
            id: 4,
            title: 'Kitchen Orders',
            icon: 'kitchen',
            color: '#10b981',
            screen: 'KitchenOrders',
            description: 'Live kitchen orders'
        },
        {
            id: 5,
            title: 'Customer Bookings',
            icon: 'event-available',
            color: '#ef4444',
            screen: 'Reservations',
            description: 'Manage reservations'
        },
        {
            id: 6,
            title: 'Stock Control',
            icon: 'inventory',
            color: '#f59e0b',
            screen: 'Inventory',
            description: 'Monitor ingredients'
        },
    ];

    const renderStatCard = (title: string, value: any, icon: string, color: string, change: string) => (
        <View style={[styles.statCard, { backgroundColor: '#2A221B', borderColor: 'rgba(255,255,255,0.05)' }]}>
            <View style={styles.statHeader}>
                <View style={[styles.statIcon, { backgroundColor: `${color}20` }]}>
                    <MaterialIcons name={icon as any} size={24} color={color} />
                </View>
                <View style={[styles.changeBadge, { backgroundColor: change.includes('+') ? '#10b98120' : '#ef444420' }]}>
                    <Text style={[styles.changeText, { color: change.includes('+') ? '#10b981' : '#ef4444' }]}>
                        {change}
                    </Text>
                </View>
            </View>
            <View style={styles.statContent}>
                <Text style={styles.statTitle}>{title}</Text>
                <Text style={styles.statValue}>
                    {title.includes('Takings') ? formatCurrency(Number(value)) : value}
                </Text>
            </View>
        </View>
    );

    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'Molo, good morning';
        if (hour < 18) return 'Molo, good afternoon';
        return 'Molo, good evening';
    };

    if (loading && !refreshing) {
        return (
            <SafeAreaView style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#ec7f13" />
                <Text style={styles.loadingText}>Loading dashboard...</Text>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <View style={styles.headerLeft}>
                    <View style={styles.avatarContainer}>
                        <Image
                            source={{
                                uri: userData?.photoURL || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=500'
                            }}
                            style={styles.avatar}
                            defaultSource={require('../../assets/images/avetor.jpg')}
                        />
                        <View style={styles.onlineDot} />
                    </View>
                    <View>
                        <Text style={styles.welcomeText}>{getGreeting()}</Text>
                        <Text style={styles.userName}>{userData?.displayName || 'Admin'} </Text>
                        <View style={styles.roleContainer}>
                            <Text style={styles.roleBadge}>ADMIN</Text>
                            <Text style={styles.locationText}>Johannesburg, SA</Text>
                        </View>
                    </View>
                </View>
                <TouchableOpacity
                    style={styles.notificationButton}
                    onPress={() => router.push('/(admin)/Notifications')}
                >
                    <MaterialIcons name="notifications" size={24} color="white" />
                    <View style={styles.notificationDot} />
                </TouchableOpacity>
            </View>

            <ScrollView
                showsVerticalScrollIndicator={false}
                style={styles.scrollView}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={handleRefresh}
                        tintColor="#ec7f13"
                        colors={['#ec7f13']}
                    />
                }
            >
                {/* Today's Overview */}
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>📊 Today's Overview</Text>
                    <Text style={styles.dateText}>
                        {new Date().toLocaleDateString('en-ZA', {
                            weekday: 'long',
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric'
                        })}
                    </Text>
                </View>

                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={styles.statsScroll}
                    contentContainerStyle={styles.statsScrollContent}
                >
                    {renderStatCard("Today's Takings", stats.revenue, 'payments', '#ec7f13', '+15%')}
                    {renderStatCard('Active Orders', `${stats.activeOrders} orders`, 'receipt-long', '#3b82f6', '+8%')}
                    {renderStatCard('Customers Served', stats.totalCustomers, 'group', '#8b5cf6', '+12%')}
                    {renderStatCard('Avg Prep Time', `${stats.avgPrepTime} mins`, 'timer', '#10b981', '-5%')}
                    {renderStatCard('Popular Dish', stats.popularDish, 'local-dining', '#ec4899', '🔥 Hot')}
                </ScrollView>

                {/* Quick Actions */}
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>⚡ Quick Actions</Text>
                    <TouchableOpacity onPress={handleRefresh}>
                        <MaterialIcons name="refresh" size={20} color="#ec7f13" />
                    </TouchableOpacity>
                </View>

                <View style={styles.actionsGrid}>
                    {quickActions.map((action) => (
                        <TouchableOpacity
                            key={action.id}
                            style={[styles.actionCard, { backgroundColor: '#2A221B', borderColor: 'rgba(255,255,255,0.05)' }]}
                            onPress={() => {
                                const screens: Record<string, string> = {
                                    'MenuManagement': '/(admin)/MenuManagement',
                                    'StaffManagement': '/(admin)/StaffManagement',
                                    'Analytics': '/(admin)/Analytics',
                                    'KitchenOrders': '/(admin)/KitchenOrders',
                                    'Reservations': '/(admin)/Reservations',
                                    'Inventory': '/(admin)/Inventory',
                                };
                                if (screens[action.screen]) {
                                    router.push(screens[action.screen] as any);
                                }
                            }}
                        >
                            <View style={[styles.actionIcon, { backgroundColor: `${action.color}20` }]}>
                                <MaterialIcons name={action.icon as any} size={28} color={action.color} />
                            </View>
                            <Text style={styles.actionTitle}>{action.title}</Text>
                            <Text style={styles.actionDescription}>{action.description}</Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Recent Orders */}
                <View style={styles.sectionHeader}>
                    <View>
                        <Text style={styles.sectionTitle}>📋 Live Orders</Text>
                        <Text style={styles.sectionSubtitle}>Real-time kitchen updates</Text>
                    </View>
                    <TouchableOpacity
                        style={styles.viewAllButton}
                        onPress={() => router.push('/(admin)/OrderManagement')}
                    >
                        <Text style={styles.viewAllText}>View All</Text>
                        <MaterialIcons name="chevron-right" size={16} color="#ec7f13" />
                    </TouchableOpacity>
                </View>

                {recentOrders.length === 0 ? (
                    <View style={styles.emptyState}>
                        <MaterialIcons name="receipt-long" size={48} color="#666" />
                        <Text style={styles.emptyStateText}>No active orders</Text>
                        <Text style={styles.emptyStateSubtext}>Orders will appear here in real-time</Text>
                    </View>
                ) : (
                    <View style={styles.ordersList}>
                        {recentOrders.map((order) => (
                            <TouchableOpacity
                                key={order.id}
                                style={[styles.orderCard, { backgroundColor: '#2A221B', borderColor: 'rgba(255,255,255,0.05)' }]}
                                onPress={() => router.push({
                                    pathname: '/(admin)/OrderDetails',
                                    params: { orderId: order.id }
                                })}
                            >
                                <View style={styles.orderLeft}>
                                    <View style={[
                                        styles.orderIcon,
                                        {
                                            backgroundColor: '#221910',
                                            borderColor: order.statusColor
                                        }
                                    ]}>
                                        <MaterialIcons
                                            name={
                                                order.type === 'dining' ? 'table-restaurant' :
                                                    order.type === 'delivery' ? 'delivery-dining' :
                                                        'takeout-dining' as any
                                            }
                                            size={20}
                                            color={order.statusColor}
                                        />
                                    </View>
                                    <View>
                                        <View style={styles.orderHeader}>
                                            <Text style={styles.orderNumber}>{order.orderNumber}</Text>
                                            <Text style={styles.orderTime}>{order.time}</Text>
                                        </View>
                                        <Text style={styles.customerName}>{order.customerName}</Text>
                                        <Text style={styles.orderDetails}>
                                            {order.items} item{order.items !== 1 ? 's' : ''} • {order.type}
                                        </Text>
                                    </View>
                                </View>
                                <View style={styles.orderRight}>
                                    <Text style={styles.orderAmount}>{formatCurrency(order.amount)}</Text>
                                    <View style={[styles.statusBadge, { backgroundColor: `${order.statusColor}20` }]}>
                                        <MaterialIcons
                                            name={
                                                order.status === 'ready' || order.status === 'delivered' ? 'check-circle' :
                                                    order.status === 'preparing' || order.status === 'cooking' ? 'timer' :
                                                        'pending-actions'
                                            }
                                            size={12}
                                            color={order.statusColor}
                                        />
                                        <Text style={[styles.statusText, { color: order.statusColor }]}>
                                            {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                                        </Text>
                                    </View>
                                </View>
                            </TouchableOpacity>
                        ))}
                    </View>
                )}

                {/* Quick Tips */}
                <View style={[styles.section, { backgroundColor: 'rgba(236, 127, 19, 0.1)', borderColor: 'rgba(236, 127, 19, 0.3)' }]}>
                    <View style={styles.tipsHeader}>
                        <MaterialIcons name="lightbulb" size={20} color="#ec7f13" />
                        <Text style={styles.tipsTitle}>Pro Tips</Text>
                    </View>
                    <Text style={styles.tipsText}>
                        • Stock up on bunny chow bread for lunch rush{'\n'}
                        • Check braai supplies for weekend bookings{'\n'}
                        • Update specials with seasonal local ingredients
                    </Text>
                </View>

                {/* Logout Button */}
                <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                    <MaterialIcons name="logout" size={20} color="white" />
                    <Text style={styles.logoutText}>Logout</Text>
                </TouchableOpacity>
            </ScrollView>

            {/* Bottom Navigation */}
            <View style={styles.bottomNav}>
                <TouchableOpacity style={styles.navItem}>
                    <View style={styles.navIconActive}>
                        <MaterialIcons name="dashboard" size={22} color="#ec7f13" />
                    </View>
                    <Text style={[styles.navText, { color: '#ec7f13' }]}>Home</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.navItem}
                    onPress={() => router.push('/(admin)/OrderManagement')}
                >
                    <View style={styles.navIcon}>
                        <MaterialIcons name="receipt-long" size={22} color="#b9ab9d" />
                    </View>
                    <Text style={styles.navText}>Orders</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.navItem}
                    onPress={() => router.push('/(admin)/MenuManagement')}
                >
                    <View style={styles.navIcon}>
                        <MaterialIcons name="restaurant-menu" size={22} color="#b9ab9d" />
                    </View>
                    <Text style={styles.navText}>Menu</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.navItem}
                    onPress={() => router.push('/(admin)/Profile')}
                >
                    <View style={styles.navIcon}>
                        <MaterialIcons name="person" size={22} color="#b9ab9d" />
                    </View>
                    <Text style={styles.navText}>Profile</Text>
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
        backgroundColor: '#221910',
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        color: '#b9ab9d',
        marginTop: 12,
        fontSize: 14,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: Platform.OS === 'ios' ? 60 : 40,
        paddingBottom: 20,
        backgroundColor: '#221910',
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(236, 127, 19, 0.1)',
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    avatarContainer: {
        position: 'relative',
    },
    avatar: {
        width: 50,
        height: 50,
        borderRadius: 25,
        borderWidth: 2,
        borderColor: '#ec7f13',
    },
    onlineDot: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: '#10b981',
        borderWidth: 2,
        borderColor: '#221910',
    },
    welcomeText: {
        color: '#b9ab9d',
        fontSize: 12,
        fontWeight: '500',
    },
    userName: {
        color: 'white',
        fontSize: 18,
        fontWeight: '700',
    },
    roleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginTop: 2,
    },
    roleBadge: {
        backgroundColor: '#ec7f13',
        color: 'white',
        fontSize: 10,
        fontWeight: '700',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
    },
    locationText: {
        color: '#b9ab9d',
        fontSize: 10,
        fontStyle: 'italic',
    },
    notificationButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#2A221B',
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
    },
    notificationDot: {
        position: 'absolute',
        top: 10,
        right: 10,
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#ec7f13',
    },
    scrollView: {
        flex: 1,
        paddingHorizontal: 20,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 24,
        marginBottom: 12,
    },
    sectionTitle: {
        color: 'white',
        fontSize: 18,
        fontWeight: '700',
    },
    sectionSubtitle: {
        color: '#b9ab9d',
        fontSize: 12,
        marginTop: 2,
    },
    dateText: {
        color: '#ec7f13',
        fontSize: 12,
        fontWeight: '600',
    },
    statsScroll: {
        marginHorizontal: -20,
        paddingHorizontal: 20,
    },
    statsScrollContent: {
        paddingRight: 20,
    },
    statCard: {
        width: 160,
        borderRadius: 16,
        padding: 16,
        marginRight: 12,
        borderWidth: 1,
    },
    statHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    statIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    changeBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
    },
    changeText: {
        fontSize: 11,
        fontWeight: '700',
    },
    statContent: {
        marginTop: 12,
    },
    statTitle: {
        color: '#b9ab9d',
        fontSize: 13,
        fontWeight: '500',
    },
    statValue: {
        color: 'white',
        fontSize: 22,
        fontWeight: '800',
        marginTop: 4,
    },
    actionsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
        marginBottom: 20,
    },
    actionCard: {
        width: (width - 52) / 2,
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
    },
    actionIcon: {
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    actionTitle: {
        color: 'white',
        fontSize: 14,
        fontWeight: '700',
        marginBottom: 4,
    },
    actionDescription: {
        color: '#b9ab9d',
        fontSize: 11,
        lineHeight: 14,
    },
    viewAllButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    viewAllText: {
        color: '#ec7f13',
        fontSize: 14,
        fontWeight: '600',
    },
    ordersList: {
        gap: 12,
        marginBottom: 24,
    },
    orderCard: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
    },
    orderLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        flex: 1,
    },
    orderIcon: {
        width: 40,
        height: 40,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
    },
    orderHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    orderNumber: {
        color: 'white',
        fontSize: 14,
        fontWeight: '700',
    },
    orderTime: {
        color: '#b9ab9d',
        fontSize: 11,
    },
    customerName: {
        color: 'white',
        fontSize: 13,
        fontWeight: '600',
        marginTop: 2,
    },
    orderDetails: {
        color: '#b9ab9d',
        fontSize: 11,
        marginTop: 2,
    },
    orderRight: {
        alignItems: 'flex-end',
        gap: 6,
    },
    orderAmount: {
        color: 'white',
        fontSize: 15,
        fontWeight: '700',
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
        fontSize: 11,
        fontWeight: '700',
    },
    section: {
        borderRadius: 16,
        padding: 16,
        marginBottom: 20,
        borderWidth: 1,
    },
    tipsHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 12,
    },
    tipsTitle: {
        color: 'white',
        fontSize: 16,
        fontWeight: '700',
    },
    tipsText: {
        color: '#b9ab9d',
        fontSize: 13,
        lineHeight: 20,
    },
    emptyState: {
        alignItems: 'center',
        padding: 40,
        borderRadius: 16,
        backgroundColor: '#2A221B',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.05)',
        marginBottom: 20,
    },
    emptyStateText: {
        color: '#b9ab9d',
        fontSize: 16,
        fontWeight: '600',
        marginTop: 16,
        marginBottom: 4,
    },
    emptyStateSubtext: {
        color: '#666',
        fontSize: 14,
        textAlign: 'center',
    },
    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        backgroundColor: '#dc2626',
        borderRadius: 12,
        padding: 16,
        marginVertical: 20,
    },
    logoutText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
    },
    bottomNav: {
        flexDirection: 'row',
        backgroundColor: '#181411',
        borderTopWidth: 1,
        borderTopColor: 'rgba(255,255,255,0.1)',
        paddingHorizontal: 20,
        paddingVertical: 12,
        paddingBottom: Platform.OS === 'ios' ? 34 : 12,
    },
    navItem: {
        flex: 1,
        alignItems: 'center',
        gap: 4,
    },
    navIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.05)',
    },
    navIconActive: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(236, 127, 19, 0.1)',
    },
    navText: {
        color: '#b9ab9d',
        fontSize: 11,
        fontWeight: '500',
    },
});