// app/(admin)/AnalyticsScreen.tsx
import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    SafeAreaView,
    Dimensions,
    ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../src/config/firebase';
import { format } from 'date-fns';

const { width } = Dimensions.get('window');

interface RevenueData {
    date: string;
    amount: number;
}

interface TopItem {
    id: string;
    name: string;
    orders: number;
    revenue: number;
}

export default function AnalyticsScreen() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [timeFrame, setTimeFrame] = useState<'today' | 'week' | 'month'>('today');
    const [revenueData, setRevenueData] = useState<RevenueData[]>([]);
    const [topItems, setTopItems] = useState<TopItem[]>([]);
    const [stats, setStats] = useState({
        totalRevenue: 0,
        totalOrders: 0,
        avgOrderValue: 0,
        peakHour: '12:00 PM',
    });

    useEffect(() => {
        loadAnalytics();
    }, [timeFrame]);

    const loadAnalytics = async () => {
        try {
            setLoading(true);

            // Load orders
            const ordersRef = collection(db, 'orders');
            const ordersSnapshot = await getDocs(ordersRef);
            const orders = ordersSnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));

            // Calculate stats
            const totalRevenue = orders.reduce((sum, order: any) => sum + (order.finalAmount || 0), 0);
            const totalOrders = orders.length;
            const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

            // Calculate daily revenue (sample data)
            const sampleRevenue: RevenueData[] = [
                { date: 'Mon', amount: 4200 },
                { date: 'Tue', amount: 5800 },
                { date: 'Wed', amount: 3900 },
                { date: 'Thu', amount: 6200 },
                { date: 'Fri', amount: 7800 },
                { date: 'Sat', amount: 8500 },
                { date: 'Sun', amount: 7200 },
            ];

            // Sample top items
            const sampleTopItems: TopItem[] = [
                { id: '1', name: 'Bunny Chow', orders: 142, revenue: 12400 },
                { id: '2', name: 'Cape Malay Curry', orders: 98, revenue: 10500 },
                { id: '3', name: 'Bobotie', orders: 85, revenue: 8900 },
                { id: '4', name: 'Koeksisters', orders: 76, revenue: 4500 },
                { id: '5', name: 'Braai Platter', orders: 65, revenue: 7800 },
            ];

            setRevenueData(sampleRevenue);
            setTopItems(sampleTopItems);
            setStats({
                totalRevenue,
                totalOrders,
                avgOrderValue,
                peakHour: '12:00 PM - 2:00 PM',
            });

        } catch (error) {
            console.error('Error loading analytics:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (amount: number): string => {
        return new Intl.NumberFormat('en-ZA', {
            style: 'currency',
            currency: 'ZAR',
            minimumFractionDigits: 2,
        }).format(amount);
    };

    const getRevenuePercentage = (amount: number): number => {
        const maxAmount = Math.max(...revenueData.map(r => r.amount));
        return maxAmount > 0 ? (amount / maxAmount) * 100 : 0;
    };

    if (loading) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#ec7f13" />
                    <Text style={styles.loadingText}>Loading analytics...</Text>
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
                <Text style={styles.headerTitle}>Analytics</Text>
                <TouchableOpacity style={styles.downloadButton}>
                    <MaterialIcons name="download" size={24} color="#ec7f13" />
                </TouchableOpacity>
            </View>

            <ScrollView style={styles.scrollView}>
                {/* Time Frame Selector */}
                <View style={styles.timeFrameContainer}>
                    <TouchableOpacity
                        style={[styles.timeFrameButton, timeFrame === 'today' && styles.timeFrameActive]}
                        onPress={() => setTimeFrame('today')}
                    >
                        <Text style={[styles.timeFrameText, timeFrame === 'today' && styles.timeFrameTextActive]}>
                            Today
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.timeFrameButton, timeFrame === 'week' && styles.timeFrameActive]}
                        onPress={() => setTimeFrame('week')}
                    >
                        <Text style={[styles.timeFrameText, timeFrame === 'week' && styles.timeFrameTextActive]}>
                            This Week
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.timeFrameButton, timeFrame === 'month' && styles.timeFrameActive]}
                        onPress={() => setTimeFrame('month')}
                    >
                        <Text style={[styles.timeFrameText, timeFrame === 'month' && styles.timeFrameTextActive]}>
                            This Month
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Key Stats */}
                <View style={styles.statsGrid}>
                    <View style={styles.statCard}>
                        <View style={[styles.statIcon, { backgroundColor: 'rgba(236, 127, 19, 0.1)' }]}>
                            <MaterialIcons name="payments" size={24} color="#ec7f13" />
                        </View>
                        <Text style={styles.statValue}>{formatCurrency(stats.totalRevenue)}</Text>
                        <Text style={styles.statLabel}>Total Revenue</Text>
                        <View style={styles.changeBadge}>
                            <MaterialIcons name="trending-up" size={14} color="#10b981" />
                            <Text style={[styles.changeText, { color: '#10b981' }]}>+12%</Text>
                        </View>
                    </View>

                    <View style={styles.statCard}>
                        <View style={[styles.statIcon, { backgroundColor: 'rgba(59, 130, 246, 0.1)' }]}>
                            <MaterialIcons name="receipt-long" size={24} color="#3b82f6" />
                        </View>
                        <Text style={styles.statValue}>{stats.totalOrders}</Text>
                        <Text style={styles.statLabel}>Total Orders</Text>
                        <View style={styles.changeBadge}>
                            <MaterialIcons name="trending-up" size={14} color="#10b981" />
                            <Text style={[styles.changeText, { color: '#10b981' }]}>+8%</Text>
                        </View>
                    </View>

                    <View style={styles.statCard}>
                        <View style={[styles.statIcon, { backgroundColor: 'rgba(16, 185, 129, 0.1)' }]}>
                            <MaterialIcons name="show-chart" size={24} color="#10b981" />
                        </View>
                        <Text style={styles.statValue}>{formatCurrency(stats.avgOrderValue)}</Text>
                        <Text style={styles.statLabel}>Avg. Order Value</Text>
                        <View style={styles.changeBadge}>
                            <MaterialIcons name="trending-up" size={14} color="#10b981" />
                            <Text style={[styles.changeText, { color: '#10b981' }]}>+5%</Text>
                        </View>
                    </View>

                    <View style={styles.statCard}>
                        <View style={[styles.statIcon, { backgroundColor: 'rgba(139, 92, 246, 0.1)' }]}>
                            <MaterialIcons name="access-time" size={24} color="#8b5cf6" />
                        </View>
                        <Text style={styles.statValue}>{stats.peakHour}</Text>
                        <Text style={styles.statLabel}>Peak Hour</Text>
                        <View style={styles.changeBadge}>
                            <MaterialIcons name="info" size={14} color="#b9ab9d" />
                            <Text style={[styles.changeText, { color: '#b9ab9d' }]}>Consistent</Text>
                        </View>
                    </View>
                </View>

                {/* Revenue Chart */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Revenue Trend</Text>
                        <Text style={styles.sectionSubtitle}>Last 7 days</Text>
                    </View>

                    <View style={styles.chartContainer}>
                        <View style={styles.chartBars}>
                            {revenueData.map((day, index) => {
                                const percentage = getRevenuePercentage(day.amount);
                                return (
                                    <View key={day.date} style={styles.chartColumn}>
                                        <View style={[styles.chartBar, { height: `${percentage}%` }]} />
                                        <Text style={styles.chartLabel}>{day.date}</Text>
                                        <Text style={styles.chartValue}>{formatCurrency(day.amount)}</Text>
                                    </View>
                                );
                            })}
                        </View>
                    </View>
                </View>

                {/* Top Selling Items */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Top Selling Items</Text>
                        <TouchableOpacity>
                            <Text style={styles.viewAllText}>View All</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.topItemsList}>
                        {topItems.map((item, index) => (
                            <View key={item.id} style={styles.topItemCard}>
                                <View style={styles.rankBadge}>
                                    <Text style={styles.rankText}>#{index + 1}</Text>
                                </View>
                                <View style={styles.topItemInfo}>
                                    <Text style={styles.topItemName}>{item.name}</Text>
                                    <Text style={styles.topItemDetails}>
                                        {item.orders} orders • {formatCurrency(item.revenue)}
                                    </Text>
                                </View>
                                <View style={styles.revenueBadge}>
                                    <Text style={styles.revenueText}>
                                        {formatCurrency(item.revenue / item.orders)}
                                    </Text>
                                    <Text style={styles.revenueLabel}>Avg. per order</Text>
                                </View>
                            </View>
                        ))}
                    </View>
                </View>

                {/* Order Type Distribution */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Order Type Distribution</Text>
                    <View style={styles.distributionGrid}>
                        <View style={styles.distributionItem}>
                            <View style={[styles.distributionIcon, { backgroundColor: 'rgba(236, 127, 19, 0.1)' }]}>
                                <MaterialIcons name="table-restaurant" size={24} color="#ec7f13" />
                            </View>
                            <Text style={styles.distributionValue}>45%</Text>
                            <Text style={styles.distributionLabel}>Dine-in</Text>
                        </View>
                        <View style={styles.distributionItem}>
                            <View style={[styles.distributionIcon, { backgroundColor: 'rgba(59, 130, 246, 0.1)' }]}>
                                <MaterialIcons name="delivery-dining" size={24} color="#3b82f6" />
                            </View>
                            <Text style={styles.distributionValue}>35%</Text>
                            <Text style={styles.distributionLabel}>Delivery</Text>
                        </View>
                        <View style={styles.distributionItem}>
                            <View style={[styles.distributionIcon, { backgroundColor: 'rgba(16, 185, 129, 0.1)' }]}>
                                <MaterialIcons name="takeout-dining" size={24} color="#10b981" />
                            </View>
                            <Text style={styles.distributionValue}>20%</Text>
                            <Text style={styles.distributionLabel}>Takeaway</Text>
                        </View>
                    </View>
                </View>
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
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        color: 'white',
        fontSize: 20,
        fontWeight: '700',
    },
    downloadButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        justifyContent: 'center',
        alignItems: 'center',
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
    scrollView: {
        flex: 1,
        paddingHorizontal: 20,
    },
    timeFrameContainer: {
        flexDirection: 'row',
        backgroundColor: '#2A221B',
        borderRadius: 12,
        padding: 4,
        marginBottom: 24,
    },
    timeFrameButton: {
        flex: 1,
        paddingVertical: 10,
        borderRadius: 8,
        alignItems: 'center',
    },
    timeFrameActive: {
        backgroundColor: '#ec7f13',
    },
    timeFrameText: {
        color: '#b9ab9d',
        fontSize: 14,
        fontWeight: '600',
    },
    timeFrameTextActive: {
        color: 'white',
    },
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
        marginBottom: 24,
    },
    statCard: {
        width: (width - 52) / 2,
        backgroundColor: '#2A221B',
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.05)',
    },
    statIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    statValue: {
        color: 'white',
        fontSize: 20,
        fontWeight: '800',
        marginBottom: 4,
    },
    statLabel: {
        color: '#b9ab9d',
        fontSize: 12,
        fontWeight: '600',
        marginBottom: 8,
    },
    changeBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    changeText: {
        fontSize: 12,
        fontWeight: '700',
    },
    section: {
        marginBottom: 32,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    sectionTitle: {
        color: 'white',
        fontSize: 18,
        fontWeight: '700',
    },
    sectionSubtitle: {
        color: '#b9ab9d',
        fontSize: 14,
    },
    viewAllText: {
        color: '#ec7f13',
        fontSize: 14,
        fontWeight: '600',
    },
    chartContainer: {
        backgroundColor: '#2A221B',
        borderRadius: 16,
        padding: 20,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.05)',
    },
    chartBars: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        height: 200,
        justifyContent: 'space-between',
    },
    chartColumn: {
        alignItems: 'center',
        flex: 1,
    },
    chartBar: {
        width: 30,
        backgroundColor: '#ec7f13',
        borderRadius: 8,
        marginBottom: 8,
        minHeight: 20,
    },
    chartLabel: {
        color: '#b9ab9d',
        fontSize: 12,
        fontWeight: '600',
    },
    chartValue: {
        color: 'white',
        fontSize: 10,
        fontWeight: '700',
        marginTop: 4,
    },
    topItemsList: {
        gap: 12,
    },
    topItemCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#2A221B',
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.05)',
    },
    rankBadge: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: 'rgba(236, 127, 19, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    rankText: {
        color: '#ec7f13',
        fontSize: 12,
        fontWeight: '700',
    },
    topItemInfo: {
        flex: 1,
    },
    topItemName: {
        color: 'white',
        fontSize: 16,
        fontWeight: '700',
        marginBottom: 4,
    },
    topItemDetails: {
        color: '#b9ab9d',
        fontSize: 12,
    },
    revenueBadge: {
        alignItems: 'flex-end',
    },
    revenueText: {
        color: '#ec7f13',
        fontSize: 14,
        fontWeight: '700',
        marginBottom: 2,
    },
    revenueLabel: {
        color: '#b9ab9d',
        fontSize: 10,
    },
    distributionGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    distributionItem: {
        alignItems: 'center',
        backgroundColor: '#2A221B',
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.05)',
        width: (width - 60) / 3,
    },
    distributionIcon: {
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    distributionValue: {
        color: 'white',
        fontSize: 18,
        fontWeight: '800',
        marginBottom: 4,
    },
    distributionLabel: {
        color: '#b9ab9d',
        fontSize: 12,
        fontWeight: '600',
    },
});