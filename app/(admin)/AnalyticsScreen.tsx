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
import { collection, getDocs, query, where, Timestamp } from 'firebase/firestore';
import { db } from '../../src/config/firebase';
import { COLORS } from '../../src/validation/color';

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

            const now = new Date();
            let startDate: Date;

            switch (timeFrame) {
                case 'today':
                    startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                    break;
                case 'week':
                    startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                    break;
                case 'month':
                    startDate = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
                    break;
                default:
                    startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            }

            const ordersQuery = query(
                collection(db, 'orders'),
                where('createdAt', '>=', Timestamp.fromDate(startDate))
            );

            const ordersSnapshot = await getDocs(ordersQuery);
            const orders = ordersSnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));

            const totalRevenue = orders.reduce((sum: number, order: any) =>
                sum + (order.finalAmount || order.totalAmount || 0), 0);
            const totalOrders = orders.length;
            const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

            const orderHours: Record<string, number> = {};
            orders.forEach((order: any) => {
                if (order.createdAt) {
                    const date = order.createdAt.toDate ? order.createdAt.toDate() : new Date(order.createdAt);
                    const hour = date.getHours();
                    orderHours[hour] = (orderHours[hour] || 0) + 1;
                }
            });

            let peakHour = '12:00 PM';
            let maxCount = 0;
            Object.entries(orderHours).forEach(([hour, count]) => {
                if (count > maxCount) {
                    maxCount = count;
                    const hourNum = parseInt(hour);
                    const period = hourNum >= 12 ? 'PM' : 'AM';
                    const displayHour = hourNum % 12 || 12;
                    peakHour = `${displayHour}:00 ${period}`;
                }
            });

            const dailyRevenue: Record<string, number> = {};
            const itemSales: Record<string, { name: string; orders: number; revenue: number }> = {};

            orders.forEach((order: any) => {
                const date = order.createdAt?.toDate ? order.createdAt.toDate() : new Date(order.createdAt);
                const dayKey = date.toLocaleDateString('en-US', { weekday: 'short' });
                dailyRevenue[dayKey] = (dailyRevenue[dayKey] || 0) + (order.finalAmount || order.totalAmount || 0);

                order.items?.forEach((item: any) => {
                    if (!itemSales[item.id || item.name]) {
                        itemSales[item.id || item.name] = {
                            name: item.name || 'Unknown',
                            orders: 0,
                            revenue: 0
                        };
                    }
                    itemSales[item.id || item.name].orders += item.quantity || 1;
                    itemSales[item.id || item.name].revenue += (item.price || 0) * (item.quantity || 1);
                });
            });

            const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
            const revenueChartData = weekdays.map(day => ({
                date: day,
                amount: dailyRevenue[day] || 0
            }));

            const sortedItems = Object.entries(itemSales)
                .map(([id, data]) => ({ id, ...data }))
                .sort((a, b) => b.revenue - a.revenue)
                .slice(0, 5);

            setRevenueData(revenueChartData);
            setTopItems(sortedItems);
            setStats({
                totalRevenue,
                totalOrders,
                avgOrderValue,
                peakHour: `${peakHour} - ${(parseInt(peakHour.split(':')[0]) + 2) % 12 || 12}:00 PM`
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
                    <ActivityIndicator size="large" color={COLORS.primary.orange} />
                    <Text style={styles.loadingText}>Loading analytics...</Text>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <MaterialIcons name="arrow-back" size={24} color="white" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Analytics</Text>
                <TouchableOpacity style={styles.downloadButton}>
                    <MaterialIcons name="download" size={24} color={COLORS.primary.orange} />
                </TouchableOpacity>
            </View>

            <ScrollView style={styles.scrollView}>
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

                <View style={styles.statsGrid}>
                    <View style={styles.statCard}>
                        <View style={[styles.statIcon, { backgroundColor: 'rgba(236, 127, 19, 0.1)' }]}>
                            <MaterialIcons name="payments" size={24} color={COLORS.primary.orange} />
                        </View>
                        <Text style={styles.statValue}>{formatCurrency(stats.totalRevenue)}</Text>
                        <Text style={styles.statLabel}>Total Revenue</Text>
                        <View style={styles.changeBadge}>
                            <MaterialIcons name="trending-up" size={14} color={COLORS.state.success} />
                            <Text style={[styles.changeText, { color: COLORS.state.success }]}>+12%</Text>
                        </View>
                    </View>

                    <View style={styles.statCard}>
                        <View style={[styles.statIcon, { backgroundColor: 'rgba(59, 130, 246, 0.1)' }]}>
                            <MaterialIcons name="receipt-long" size={24} color={COLORS.state.info} />
                        </View>
                        <Text style={styles.statValue}>{stats.totalOrders}</Text>
                        <Text style={styles.statLabel}>Total Orders</Text>
                        <View style={styles.changeBadge}>
                            <MaterialIcons name="trending-up" size={14} color={COLORS.state.success} />
                            <Text style={[styles.changeText, { color: COLORS.state.success }]}>+8%</Text>
                        </View>
                    </View>

                    <View style={styles.statCard}>
                        <View style={[styles.statIcon, { backgroundColor: 'rgba(16, 185, 129, 0.1)' }]}>
                            <MaterialIcons name="show-chart" size={24} color={COLORS.state.success} />
                        </View>
                        <Text style={styles.statValue}>{formatCurrency(stats.avgOrderValue)}</Text>
                        <Text style={styles.statLabel}>Avg. Order Value</Text>
                        <View style={styles.changeBadge}>
                            <MaterialIcons name="trending-up" size={14} color={COLORS.state.success} />
                            <Text style={[styles.changeText, { color: COLORS.state.success }]}>+5%</Text>
                        </View>
                    </View>

                    <View style={styles.statCard}>
                        <View style={[styles.statIcon, { backgroundColor: 'rgba(139, 92, 246, 0.1)' }]}>
                            <MaterialIcons name="access-time" size={24} color="#8b5cf6" />
                        </View>
                        <Text style={styles.statValue}>{stats.peakHour}</Text>
                        <Text style={styles.statLabel}>Peak Hour</Text>
                        <View style={styles.changeBadge}>
                            <MaterialIcons name="info" size={14} color={COLORS.text.secondary} />
                            <Text style={[styles.changeText, { color: COLORS.text.secondary }]}>Consistent</Text>
                        </View>
                    </View>
                </View>

                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>
                            <MaterialIcons name="trending-up" size={18} color={COLORS.text.primary} /> Revenue Trend
                        </Text>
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

                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>
                            <MaterialIcons name="local-fire-department" size={18} color={COLORS.text.primary} /> Top Selling Items
                        </Text>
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

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>
                        <MaterialIcons name="pie-chart" size={18} color={COLORS.text.primary} /> Order Type Distribution
                    </Text>
                    <View style={styles.distributionGrid}>
                        <View style={styles.distributionItem}>
                            <View style={[styles.distributionIcon, { backgroundColor: 'rgba(236, 127, 19, 0.1)' }]}>
                                <MaterialIcons name="table-restaurant" size={24} color={COLORS.primary.orange} />
                            </View>
                            <Text style={styles.distributionValue}>45%</Text>
                            <Text style={styles.distributionLabel}>Dine-in</Text>
                        </View>
                        <View style={styles.distributionItem}>
                            <View style={[styles.distributionIcon, { backgroundColor: 'rgba(59, 130, 246, 0.1)' }]}>
                                <MaterialIcons name="delivery-dining" size={24} color={COLORS.state.info} />
                            </View>
                            <Text style={styles.distributionValue}>35%</Text>
                            <Text style={styles.distributionLabel}>Delivery</Text>
                        </View>
                        <View style={styles.distributionItem}>
                            <View style={[styles.distributionIcon, { backgroundColor: 'rgba(16, 185, 129, 0.1)' }]}>
                                <MaterialIcons name="takeout-dining" size={24} color={COLORS.state.success} />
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
        backgroundColor: COLORS.neutral.background,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingTop: 60,
        paddingBottom: 20,
        backgroundColor: COLORS.neutral.background,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: COLORS.neutral.surface,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        color: COLORS.text.primary,
        fontSize: 20,
        fontWeight: '700',
    },
    downloadButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: COLORS.neutral.surface,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        color: COLORS.primary.orange,
        marginTop: 16,
        fontSize: 16,
    },
    scrollView: {
        flex: 1,
        paddingHorizontal: 20,
    },
    timeFrameContainer: {
        flexDirection: 'row',
        backgroundColor: COLORS.neutral.surface,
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
        backgroundColor: COLORS.primary.orange,
    },
    timeFrameText: {
        color: COLORS.text.secondary,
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
        backgroundColor: COLORS.neutral.surface,
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: COLORS.neutral.borderLight,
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
        color: COLORS.text.primary,
        fontSize: 20,
        fontWeight: '800',
        marginBottom: 4,
    },
    statLabel: {
        color: COLORS.text.secondary,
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
        color: COLORS.text.primary,
        fontSize: 18,
        fontWeight: '700',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    sectionSubtitle: {
        color: COLORS.text.secondary,
        fontSize: 14,
    },
    viewAllText: {
        color: COLORS.primary.orange,
        fontSize: 14,
        fontWeight: '600',
    },
    chartContainer: {
        backgroundColor: COLORS.neutral.surface,
        borderRadius: 16,
        padding: 20,
        borderWidth: 1,
        borderColor: COLORS.neutral.borderLight,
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
        backgroundColor: COLORS.primary.orange,
        borderRadius: 8,
        marginBottom: 8,
        minHeight: 20,
    },
    chartLabel: {
        color: COLORS.text.secondary,
        fontSize: 12,
        fontWeight: '600',
    },
    chartValue: {
        color: COLORS.text.primary,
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
        backgroundColor: COLORS.neutral.surface,
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: COLORS.neutral.borderLight,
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
        color: COLORS.primary.orange,
        fontSize: 12,
        fontWeight: '700',
    },
    topItemInfo: {
        flex: 1,
    },
    topItemName: {
        color: COLORS.text.primary,
        fontSize: 16,
        fontWeight: '700',
        marginBottom: 4,
    },
    topItemDetails: {
        color: COLORS.text.secondary,
        fontSize: 12,
    },
    revenueBadge: {
        alignItems: 'flex-end',
    },
    revenueText: {
        color: COLORS.primary.orange,
        fontSize: 14,
        fontWeight: '700',
        marginBottom: 2,
    },
    revenueLabel: {
        color: COLORS.text.secondary,
        fontSize: 10,
    },
    distributionGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    distributionItem: {
        alignItems: 'center',
        backgroundColor: COLORS.neutral.surface,
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: COLORS.neutral.borderLight,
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
        color: COLORS.text.primary,
        fontSize: 18,
        fontWeight: '800',
        marginBottom: 4,
    },
    distributionLabel: {
        color: COLORS.text.secondary,
        fontSize: 12,
        fontWeight: '600',
    },
});