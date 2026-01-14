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
    Switch,
    Modal,
    TextInput,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../src/context/AuthContext';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { collection, query, where, getDocs, orderBy, Timestamp, doc, updateDoc, setDoc } from 'firebase/firestore';
import { db } from '../../src/config/firebase';

interface NotificationItem {
    id: string;
    title: string;
    message: string;
    type: 'order' | 'system' | 'alert' | 'marketing';
    read: boolean;
    timestamp: Timestamp;
    data?: any;
    icon: string;
    iconColor: string;
    priority: 'high' | 'medium' | 'low';
}

interface NotificationSetting {
    id: string;
    title: string;
    description: string;
    enabled: boolean;
    type: string;
}

export default function NotificationsScreen() {
    const router = useRouter();
    const { user, userData } = useAuth();
    const [notifications, setNotifications] = useState<NotificationItem[]>([]);
    const [filter, setFilter] = useState<'all' | 'unread' | 'orders'>('all');
    const [settings, setSettings] = useState<NotificationSetting[]>([
        { id: '1', title: 'New Orders', description: 'Receive notifications for new orders', enabled: true, type: 'orders' },
        { id: '2', title: 'Order Updates', description: 'When order status changes', enabled: true, type: 'orders' },
        { id: '3', title: 'Low Stock Alerts', description: 'Ingredient stock warnings', enabled: true, type: 'alert' },
        { id: '4', title: 'Table Reservations', description: 'New bookings & cancellations', enabled: true, type: 'system' },
        { id: '5', title: 'Staff Messages', description: 'Team communication', enabled: true, type: 'system' },
        { id: '6', title: 'Daily Reports', description: 'Sales & performance summaries', enabled: false, type: 'marketing' },
        { id: '7', title: 'Special Offers', description: 'Promotions & discounts', enabled: false, type: 'marketing' },
        { id: '8', title: 'System Maintenance', description: 'App updates & maintenance', enabled: true, type: 'system' },
    ]);
    const [loading, setLoading] = useState(true);
    const [showSettings, setShowSettings] = useState(false);
    const [customNotification, setCustomNotification] = useState({
        title: '',
        message: '',
        type: 'alert' as 'order' | 'system' | 'alert' | 'marketing',
    });

    useEffect(() => {
        loadNotifications();
    }, []);

    const loadNotifications = async () => {
        try {
            setLoading(true);
            // For now, create mock notifications
            // In production, you would fetch from Firestore
            const mockNotifications: NotificationItem[] = [
                {
                    id: '1',
                    title: 'New Order Received',
                    message: 'Table 4 ordered Bunny Chow (Large) x2, Pap & Wors x1',
                    type: 'order',
                    read: false,
                    timestamp: Timestamp.now(),
                    icon: 'restaurant',
                    iconColor: '#ec7f13',
                    priority: 'high'
                },
                {
                    id: '2',
                    title: 'Low Stock Alert',
                    message: 'Samp & Beans ingredients running low. Reorder suggested.',
                    type: 'alert',
                    read: true,
                    timestamp: Timestamp.fromDate(new Date(Date.now() - 3600000)),
                    icon: 'warning',
                    iconColor: '#ef4444',
                    priority: 'high'
                },
                {
                    id: '3',
                    title: 'Table Reservation',
                    message: 'New booking for 6 people at 19:00 today',
                    type: 'system',
                    read: false,
                    timestamp: Timestamp.fromDate(new Date(Date.now() - 7200000)),
                    icon: 'event-available',
                    iconColor: '#3b82f6',
                    priority: 'medium'
                },
                {
                    id: '4',
                    title: 'Order #ORD1234 Ready',
                    message: 'Order for Thabo is ready for pickup',
                    type: 'order',
                    read: true,
                    timestamp: Timestamp.fromDate(new Date(Date.now() - 10800000)),
                    icon: 'check-circle',
                    iconColor: '#10b981',
                    priority: 'medium'
                },
                {
                    id: '5',
                    title: 'Staff Shift Reminder',
                    message: 'Your shift starts in 30 minutes',
                    type: 'system',
                    read: true,
                    timestamp: Timestamp.fromDate(new Date(Date.now() - 14400000)),
                    icon: 'schedule',
                    iconColor: '#8b5cf6',
                    priority: 'low'
                },
                {
                    id: '6',
                    title: 'Weekend Special Alert',
                    message: 'Braai platters are trending this weekend. Stock up!',
                    type: 'marketing',
                    read: false,
                    timestamp: Timestamp.fromDate(new Date(Date.now() - 18000000)),
                    icon: 'local-fire-department',
                    iconColor: '#ec4899',
                    priority: 'low'
                },
                {
                    id: '7',
                    title: 'Payment Received',
                    message: 'ZAR 850.00 payment confirmed for Table 2',
                    type: 'order',
                    read: true,
                    timestamp: Timestamp.fromDate(new Date(Date.now() - 21600000)),
                    icon: 'payments',
                    iconColor: '#10b981',
                    priority: 'medium'
                },
                {
                    id: '8',
                    title: 'Equipment Maintenance',
                    message: 'Braai equipment scheduled for maintenance tomorrow',
                    type: 'system',
                    read: false,
                    timestamp: Timestamp.fromDate(new Date(Date.now() - 25200000)),
                    icon: 'build',
                    iconColor: '#f59e0b',
                    priority: 'medium'
                },
            ];

            // Sort by timestamp (newest first)
            mockNotifications.sort((a, b) => b.timestamp.toMillis() - a.timestamp.toMillis());
            setNotifications(mockNotifications);
        } catch (error) {
            console.error('Error loading notifications:', error);
            Alert.alert('Error', 'Failed to load notifications');
        } finally {
            setLoading(false);
        }
    };

    const getFilteredNotifications = () => {
        switch (filter) {
            case 'unread':
                return notifications.filter(n => !n.read);
            case 'orders':
                return notifications.filter(n => n.type === 'order');
            default:
                return notifications;
        }
    };

    const markAsRead = (id: string) => {
        setNotifications(prev => prev.map(notif =>
            notif.id === id ? { ...notif, read: true } : notif
        ));
    };

    const markAllAsRead = () => {
        Alert.alert(
            'Mark all as read',
            'Are you sure you want to mark all notifications as read?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Mark All',
                    style: 'destructive',
                    onPress: () => {
                        setNotifications(prev => prev.map(notif => ({ ...notif, read: true })));
                    }
                }
            ]
        );
    };

    const clearAllNotifications = () => {
        Alert.alert(
            'Clear all notifications',
            'This will remove all notifications. Are you sure?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Clear All',
                    style: 'destructive',
                    onPress: () => {
                        setNotifications([]);
                    }
                }
            ]
        );
    };

    const toggleSetting = (id: string) => {
        setSettings(prev => prev.map(setting =>
            setting.id === id ? { ...setting, enabled: !setting.enabled } : setting
        ));
    };

    const sendCustomNotification = async () => {
        if (!customNotification.title.trim() || !customNotification.message.trim()) {
            Alert.alert('Error', 'Please fill in both title and message');
            return;
        }

        try {
            const newNotification: NotificationItem = {
                id: Date.now().toString(),
                title: customNotification.title,
                message: customNotification.message,
                type: customNotification.type,
                read: false,
                timestamp: Timestamp.now(),
                icon: customNotification.type === 'order' ? 'restaurant' :
                    customNotification.type === 'alert' ? 'warning' :
                        customNotification.type === 'marketing' ? 'campaign' : 'notifications',
                iconColor: customNotification.type === 'order' ? '#ec7f13' :
                    customNotification.type === 'alert' ? '#ef4444' :
                        customNotification.type === 'marketing' ? '#8b5cf6' : '#3b82f6',
                priority: 'medium'
            };

            setNotifications(prev => [newNotification, ...prev]);
            setCustomNotification({ title: '', message: '', type: 'alert' });
            Alert.alert('Success', 'Notification sent!');
        } catch (error) {
            Alert.alert('Error', 'Failed to send notification');
        }
    };

    const formatTime = (timestamp: Timestamp) => {
        const date = timestamp.toDate();
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMins / 60);
        const diffDays = Math.floor(diffHours / 24);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;

        return date.toLocaleDateString('en-ZA', {
            month: 'short',
            day: 'numeric'
        });
    };

    const getTypeColor = (type: string) => {
        switch (type) {
            case 'order': return '#ec7f13';
            case 'alert': return '#ef4444';
            case 'marketing': return '#8b5cf6';
            case 'system': return '#3b82f6';
            default: return '#64748b';
        }
    };

    const getPriorityBadge = (priority: string) => {
        switch (priority) {
            case 'high':
                return { color: '#ef4444', label: 'High', icon: 'priority-high' };
            case 'medium':
                return { color: '#f59e0b', label: 'Medium', icon: 'signal-cellular-alt' };
            case 'low':
                return { color: '#10b981', label: 'Low', icon: 'signal-cellular-alt-2-bar' };
            default:
                return { color: '#64748b', label: 'Low', icon: 'signal-cellular-alt-1-bar' };
        }
    };

    const filteredNotifications = getFilteredNotifications();
    const unreadCount = notifications.filter(n => !n.read).length;

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => router.back()}
                >
                    <MaterialIcons name="arrow-back" size={24} color="white" />
                </TouchableOpacity>
                <View style={styles.headerCenter}>
                    <Text style={styles.headerTitle}>Notifications</Text>
                    <Text style={styles.headerSubtitle}>
                        {unreadCount} unread • {notifications.length} total
                    </Text>
                </View>
                <View style={styles.headerRight}>
                    <TouchableOpacity
                        style={styles.headerAction}
                        onPress={() => setShowSettings(true)}
                    >
                        <MaterialIcons name="settings" size={22} color="white" />
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={styles.headerAction}
                        onPress={markAllAsRead}
                    >
                        <MaterialIcons name="mark-email-read" size={22} color="white" />
                    </TouchableOpacity>
                </View>
            </View>

            {/* Filter Tabs */}
            <View style={styles.filterContainer}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    <TouchableOpacity
                        style={[styles.filterTab, filter === 'all' && styles.filterTabActive]}
                        onPress={() => setFilter('all')}
                    >
                        <Text style={[styles.filterText, filter === 'all' && styles.filterTextActive]}>
                            All
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.filterTab, filter === 'unread' && styles.filterTabActive]}
                        onPress={() => setFilter('unread')}
                    >
                        <View style={styles.filterBadge}>
                            <Text style={[styles.filterText, filter === 'unread' && styles.filterTextActive]}>
                                Unread
                            </Text>
                            {unreadCount > 0 && (
                                <View style={styles.unreadBadge}>
                                    <Text style={styles.unreadCount}>{unreadCount}</Text>
                                </View>
                            )}
                        </View>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.filterTab, filter === 'orders' && styles.filterTabActive]}
                        onPress={() => setFilter('orders')}
                    >
                        <Text style={[styles.filterText, filter === 'orders' && styles.filterTextActive]}>
                            Orders
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.filterTab]}
                        onPress={clearAllNotifications}
                    >
                        <MaterialIcons name="delete-sweep" size={16} color="#ef4444" />
                        <Text style={[styles.filterText, { color: '#ef4444', marginLeft: 4 }]}>
                            Clear All
                        </Text>
                    </TouchableOpacity>
                </ScrollView>
            </View>

            {/* Notifications List */}
            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                {filteredNotifications.length === 0 ? (
                    <View style={styles.emptyState}>
                        <MaterialIcons name="notifications-off" size={64} color="#666" />
                        <Text style={styles.emptyStateTitle}>No notifications</Text>
                        <Text style={styles.emptyStateSubtitle}>
                            {filter === 'all'
                                ? "You're all caught up!"
                                : `No ${filter} notifications`}
                        </Text>
                    </View>
                ) : (
                    <View style={styles.notificationsList}>
                        {filteredNotifications.map((notification) => (
                            <TouchableOpacity
                                key={notification.id}
                                style={[
                                    styles.notificationCard,
                                    {
                                        backgroundColor: notification.read ? '#2A221B' : '#2A221B',
                                        borderLeftWidth: 4,
                                        borderLeftColor: getTypeColor(notification.type),
                                        opacity: notification.read ? 0.8 : 1
                                    }
                                ]}
                                onPress={() => markAsRead(notification.id)}
                            >
                                <View style={styles.notificationHeader}>
                                    <View style={styles.notificationLeft}>
                                        <View style={[styles.notificationIcon, { backgroundColor: `${notification.iconColor}20` }]}>
                                            <MaterialIcons
                                                name={notification.icon as any}
                                                size={20}
                                                color={notification.iconColor}
                                            />
                                        </View>
                                        <View>
                                            <Text style={styles.notificationTitle}>{notification.title}</Text>
                                            <Text style={styles.notificationTime}>
                                                {formatTime(notification.timestamp)}
                                            </Text>
                                        </View>
                                    </View>
                                    <View style={styles.notificationRight}>
                                        <View style={[
                                            styles.priorityBadge,
                                            { backgroundColor: `${getPriorityBadge(notification.priority).color}20` }
                                        ]}>
                                            <MaterialIcons
                                                name={getPriorityBadge(notification.priority).icon as any}
                                                size={12}
                                                color={getPriorityBadge(notification.priority).color}
                                            />
                                            <Text style={[
                                                styles.priorityText,
                                                { color: getPriorityBadge(notification.priority).color }
                                            ]}>
                                                {getPriorityBadge(notification.priority).label}
                                            </Text>
                                        </View>
                                        {!notification.read && (
                                            <View style={styles.unreadDot} />
                                        )}
                                    </View>
                                </View>
                                <Text style={styles.notificationMessage}>{notification.message}</Text>
                                <View style={styles.notificationActions}>
                                    <TouchableOpacity
                                        style={styles.actionButton}
                                        onPress={() => {
                                            // Handle action based on notification type
                                            if (notification.type === 'order') {
                                                router.push('/(admin)/OrderManagement');
                                            }
                                        }}
                                    >
                                        <Text style={styles.actionText}>
                                            {notification.type === 'order' ? 'View Order' : 'View Details'}
                                        </Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={[styles.actionButton, styles.actionButtonSecondary]}
                                        onPress={() => markAsRead(notification.id)}
                                    >
                                        <Text style={styles.actionTextSecondary}>
                                            {notification.read ? 'Mark as unread' : 'Mark as read'}
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                            </TouchableOpacity>
                        ))}
                    </View>
                )}

                {/* Quick Actions */}
                <View style={styles.quickActions}>
                    <Text style={styles.sectionTitle}>Quick Actions</Text>
                    <View style={styles.actionsRow}>
                        <TouchableOpacity
                            style={styles.quickAction}
                            onPress={() => router.push('/(admin)/OrderManagement')}
                        >
                            <View style={[styles.quickIcon, { backgroundColor: 'rgba(236, 127, 19, 0.1)' }]}>
                                <MaterialIcons name="receipt-long" size={24} color="#ec7f13" />
                            </View>
                            <Text style={styles.quickText}>View Orders</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.quickAction}
                            onPress={() => setShowSettings(true)}
                        >
                            <View style={[styles.quickIcon, { backgroundColor: 'rgba(59, 130, 246, 0.1)' }]}>
                                <MaterialIcons name="settings" size={24} color="#3b82f6" />
                            </View>
                            <Text style={styles.quickText}>Settings</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.quickAction}
                            onPress={() => loadNotifications()}
                        >
                            <View style={[styles.quickIcon, { backgroundColor: 'rgba(16, 185, 129, 0.1)' }]}>
                                <MaterialIcons name="refresh" size={24} color="#10b981" />
                            </View>
                            <Text style={styles.quickText}>Refresh</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>

            {/* Settings Modal */}
            <Modal
                visible={showSettings}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setShowSettings(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Notification Settings</Text>
                            <TouchableOpacity onPress={() => setShowSettings(false)}>
                                <MaterialIcons name="close" size={24} color="white" />
                            </TouchableOpacity>
                        </View>

                        <ScrollView style={styles.settingsList}>
                            {settings.map((setting) => (
                                <View key={setting.id} style={styles.settingItem}>
                                    <View style={styles.settingInfo}>
                                        <Text style={styles.settingTitle}>{setting.title}</Text>
                                        <Text style={styles.settingDescription}>{setting.description}</Text>
                                    </View>
                                    <Switch
                                        value={setting.enabled}
                                        onValueChange={() => toggleSetting(setting.id)}
                                        trackColor={{ false: '#64748b', true: '#ec7f13' }}
                                        thumbColor={setting.enabled ? '#fff' : '#f4f3f4'}
                                    />
                                </View>
                            ))}
                        </ScrollView>

                        <View style={styles.modalSection}>
                            <Text style={styles.sectionTitle}>Send Test Notification</Text>
                            <View style={styles.testNotificationForm}>
                                <TextInput
                                    style={styles.input}
                                    placeholder="Notification title"
                                    placeholderTextColor="#666"
                                    value={customNotification.title}
                                    onChangeText={(text) => setCustomNotification(prev => ({ ...prev, title: text }))}
                                />
                                <TextInput
                                    style={[styles.input, styles.textArea]}
                                    placeholder="Notification message"
                                    placeholderTextColor="#666"
                                    value={customNotification.message}
                                    onChangeText={(text) => setCustomNotification(prev => ({ ...prev, message: text }))}
                                    multiline
                                    numberOfLines={3}
                                />
                                <TouchableOpacity
                                    style={styles.sendButton}
                                    onPress={sendCustomNotification}
                                >
                                    <MaterialIcons name="send" size={20} color="white" />
                                    <Text style={styles.sendButtonText}>Send Test Notification</Text>
                                </TouchableOpacity>
                            </View>
                        </View>

                        <TouchableOpacity
                            style={styles.modalCloseButton}
                            onPress={() => setShowSettings(false)}
                        >
                            <Text style={styles.modalCloseText}>Done</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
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
        paddingHorizontal: 20,
        paddingTop: Platform.OS === 'ios' ? 60 : 40,
        paddingBottom: 20,
        backgroundColor: '#221910',
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(236, 127, 19, 0.1)',
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#2A221B',
    },
    headerCenter: {
        flex: 1,
        marginLeft: 12,
    },
    headerTitle: {
        color: 'white',
        fontSize: 20,
        fontWeight: '700',
    },
    headerSubtitle: {
        color: '#b9ab9d',
        fontSize: 12,
        marginTop: 2,
    },
    headerRight: {
        flexDirection: 'row',
        gap: 8,
    },
    headerAction: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#2A221B',
    },
    filterContainer: {
        paddingHorizontal: 20,
        paddingVertical: 12,
        backgroundColor: '#221910',
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255,255,255,0.05)',
    },
    filterTab: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: '#2A221B',
        marginRight: 8,
        flexDirection: 'row',
        alignItems: 'center',
    },
    filterTabActive: {
        backgroundColor: '#ec7f13',
    },
    filterText: {
        color: '#b9ab9d',
        fontSize: 14,
        fontWeight: '600',
    },
    filterTextActive: {
        color: 'white',
    },
    filterBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    unreadBadge: {
        backgroundColor: '#ef4444',
        borderRadius: 10,
        minWidth: 20,
        height: 20,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 6,
    },
    unreadCount: {
        color: 'white',
        fontSize: 10,
        fontWeight: '700',
    },
    scrollView: {
        flex: 1,
        paddingHorizontal: 20,
    },
    emptyState: {
        alignItems: 'center',
        padding: 60,
    },
    emptyStateTitle: {
        color: 'white',
        fontSize: 18,
        fontWeight: '700',
        marginTop: 16,
        marginBottom: 8,
    },
    emptyStateSubtitle: {
        color: '#b9ab9d',
        fontSize: 14,
        textAlign: 'center',
    },
    notificationsList: {
        gap: 12,
        paddingVertical: 8,
    },
    notificationCard: {
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.05)',
    },
    notificationHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    notificationLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        flex: 1,
    },
    notificationIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    notificationTitle: {
        color: 'white',
        fontSize: 15,
        fontWeight: '700',
        marginBottom: 2,
    },
    notificationTime: {
        color: '#b9ab9d',
        fontSize: 12,
    },
    notificationRight: {
        alignItems: 'flex-end',
        gap: 8,
    },
    priorityBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
    },
    priorityText: {
        fontSize: 10,
        fontWeight: '700',
    },
    unreadDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#ec7f13',
    },
    notificationMessage: {
        color: '#b9ab9d',
        fontSize: 14,
        lineHeight: 20,
        marginBottom: 16,
    },
    notificationActions: {
        flexDirection: 'row',
        gap: 8,
    },
    actionButton: {
        backgroundColor: '#ec7f13',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 8,
        flex: 1,
    },
    actionText: {
        color: 'white',
        fontSize: 14,
        fontWeight: '600',
        textAlign: 'center',
    },
    actionButtonSecondary: {
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.2)',
    },
    actionTextSecondary: {
        color: '#b9ab9d',
        fontSize: 14,
        fontWeight: '600',
        textAlign: 'center',
    },
    quickActions: {
        marginTop: 24,
        marginBottom: 40,
    },
    sectionTitle: {
        color: 'white',
        fontSize: 18,
        fontWeight: '700',
        marginBottom: 16,
    },
    actionsRow: {
        flexDirection: 'row',
        gap: 12,
    },
    quickAction: {
        flex: 1,
        alignItems: 'center',
        backgroundColor: '#2A221B',
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.05)',
    },
    quickIcon: {
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    quickText: {
        color: 'white',
        fontSize: 12,
        fontWeight: '600',
        textAlign: 'center',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#221910',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        maxHeight: '90%',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255,255,255,0.1)',
    },
    modalTitle: {
        color: 'white',
        fontSize: 20,
        fontWeight: '700',
    },
    settingsList: {
        maxHeight: 300,
    },
    settingItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255,255,255,0.05)',
    },
    settingInfo: {
        flex: 1,
        marginRight: 16,
    },
    settingTitle: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 4,
    },
    settingDescription: {
        color: '#b9ab9d',
        fontSize: 14,
    },
    modalSection: {
        padding: 20,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255,255,255,0.1)',
    },
    testNotificationForm: {
        marginTop: 16,
    },
    input: {
        backgroundColor: '#2A221B',
        borderRadius: 12,
        padding: 16,
        color: 'white',
        fontSize: 16,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
        marginBottom: 12,
    },
    textArea: {
        height: 100,
        textAlignVertical: 'top',
    },
    sendButton: {
        backgroundColor: '#ec7f13',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        padding: 16,
        borderRadius: 12,
    },
    sendButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
    },
    modalCloseButton: {
        backgroundColor: '#2A221B',
        margin: 20,
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    modalCloseText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
    },
});