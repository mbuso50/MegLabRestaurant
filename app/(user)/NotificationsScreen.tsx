import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    SafeAreaView,
    StatusBar,
    Switch,
    Image,
    Alert,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

type NotificationType = 'order' | 'promotion' | 'security' | 'system';
type NotificationStatus = 'unread' | 'read' | 'archived';

interface Notification {
    id: string;
    type: NotificationType;
    title: string;
    message: string;
    time: string;
    status: NotificationStatus;
    icon: string;
    iconColor: string;
    action?: string;
}

export default function NotificationsScreen() {
    const router = useRouter();

    const [notifications, setNotifications] = useState<Notification[]>([
        {
            id: '1',
            type: 'order',
            title: 'Order Confirmed!',
            message: 'Your Braai Platter has been confirmed and will be delivered in 30-45 minutes.',
            time: 'Just now',
            status: 'unread',
            icon: 'check-circle',
            iconColor: '#10b981',
            action: 'Track Order',
        },
        {
            id: '2',
            type: 'promotion',
            title: 'Special Offer!',
            message: 'Get 20% off your next Bunny Chow order. Valid until Sunday.',
            time: '2 hours ago',
            status: 'unread',
            icon: 'local-offer',
            iconColor: '#ec7f13',
            action: 'View Offer',
        },
        {
            id: '3',
            type: 'order',
            title: 'Delivery Update',
            message: 'Your driver Thabo is 5 minutes away with your Pap & Wors order.',
            time: 'Yesterday, 18:30',
            status: 'read',
            icon: 'delivery-dining',
            iconColor: '#3b82f6',
        },
        {
            id: '4',
            type: 'security',
            title: 'Account Security',
            message: 'We noticed a new login from Johannesburg. Was this you?',
            time: '2 days ago',
            status: 'read',
            icon: 'security',
            iconColor: '#ef4444',
            action: 'Review Activity',
        },
        {
            id: '5',
            type: 'system',
            title: 'App Update Available',
            message: 'Update to version 2.1.0 for new features and performance improvements.',
            time: '3 days ago',
            status: 'read',
            icon: 'system-update',
            iconColor: '#8b5cf6',
            action: 'Update Now',
        },
        {
            id: '6',
            type: 'promotion',
            title: 'Weekend Special!',
            message: 'Buy one Biltong Platter, get one free this weekend only.',
            time: '1 week ago',
            status: 'archived',
            icon: 'celebration',
            iconColor: '#ec7f13',
        },
    ]);

    const [notificationSettings, setNotificationSettings] = useState({
        orderUpdates: true,
        promotions: true,
        securityAlerts: true,
        systemUpdates: false,
        deliveryUpdates: true,
    });

    const handleBack = () => {
        router.back();
    };

    const handleNotificationPress = (notification: Notification) => {
        // Mark as read
        if (notification.status === 'unread') {
            setNotifications(prev =>
                prev.map(n =>
                    n.id === notification.id ? { ...n, status: 'read' } : n
                )
            );
        }

        // Handle different notification types
        switch (notification.type) {
            case 'order':
                router.push('/(orders)/OrderHistoryScreen');
                break;
            case 'promotion':
                Alert.alert('Special Offer', 'Redirecting to promotions...');
                break;
            case 'security':
                router.push('/(user)/ProfileScreen');
                break;
            case 'system':
                Alert.alert('Update Available', 'Please update from the app store.');
                break;
        }
    };

    const handleNotificationAction = (notification: Notification) => {
        if (notification.action) {
            Alert.alert('Action', `Performing: ${notification.action}`);
        }
    };

    const handleMarkAllAsRead = () => {
        setNotifications(prev =>
            prev.map(notification =>
                notification.status === 'unread'
                    ? { ...notification, status: 'read' }
                    : notification
            )
        );
    };

    const handleClearAll = () => {
        Alert.alert(
            'Clear All Notifications',
            'Are you sure you want to clear all notifications?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Clear All',
                    style: 'destructive',
                    onPress: () => setNotifications([])
                },
            ]
        );
    };

    const handleSettingsChange = (key: keyof typeof notificationSettings) => {
        setNotificationSettings(prev => ({
            ...prev,
            [key]: !prev[key],
        }));
    };

    const unreadCount = notifications.filter(n => n.status === 'unread').length;

    const getNotificationIcon = (type: NotificationType) => {
        switch (type) {
            case 'order': return 'restaurant';
            case 'promotion': return 'local-offer';
            case 'security': return 'security';
            case 'system': return 'system-update';
            default: return 'notifications';
        }
    };

    const renderNotificationItem = (notification: Notification) => (
        <TouchableOpacity
            key={notification.id}
            style={[
                styles.notificationItem,
                notification.status === 'unread' && styles.unreadNotification,
            ]}
            onPress={() => handleNotificationPress(notification)}
            activeOpacity={0.7}
        >
            <View style={styles.notificationIconContainer}>
                <View style={[styles.notificationIcon, { backgroundColor: `${notification.iconColor}20` }]}>
                    <MaterialIcons
                        name={notification.icon as any}
                        size={20}
                        color={notification.iconColor}
                    />
                </View>
                {notification.status === 'unread' && (
                    <View style={styles.unreadDot} />
                )}
            </View>

            <View style={styles.notificationContent}>
                <View style={styles.notificationHeader}>
                    <Text style={styles.notificationTitle}>{notification.title}</Text>
                    <Text style={styles.notificationTime}>{notification.time}</Text>
                </View>
                <Text style={styles.notificationMessage} numberOfLines={2}>
                    {notification.message}
                </Text>
                {notification.action && (
                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={() => handleNotificationAction(notification)}
                    >
                        <Text style={styles.actionText}>{notification.action}</Text>
                        <MaterialIcons name="chevron-right" size={16} color="#ec7f13" />
                    </TouchableOpacity>
                )}
            </View>

            <TouchableOpacity
                style={styles.moreButton}
                onPress={() => Alert.alert('Options', 'More options for this notification')}
            >
                <MaterialIcons name="more-vert" size={20} color="#9ca3af" />
            </TouchableOpacity>
        </TouchableOpacity>
    );

    const renderSettingsItem = (title: string, key: keyof typeof notificationSettings, icon: string) => (
        <View style={styles.settingItem} key={key}>
            <View style={styles.settingContent}>
                <View style={styles.settingIcon}>
                    <MaterialIcons name={icon as any} size={22} color="#ec7f13" />
                </View>
                <View>
                    <Text style={styles.settingTitle}>{title}</Text>
                    <Text style={styles.settingDescription}>
                        Receive notifications about {title.toLowerCase()}
                    </Text>
                </View>
            </View>
            <Switch
                value={notificationSettings[key]}
                onValueChange={() => handleSettingsChange(key)}
                trackColor={{ false: '#4b5563', true: '#ec7f13' }}
                thumbColor="white"
            />
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#221910" />

            {/* Header */}
            <View style={styles.header}>
                <View style={styles.headerTop}>
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={handleBack}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                        <MaterialIcons name="arrow-back-ios-new" size={24} color="white" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Notifications</Text>
                    {unreadCount > 0 && (
                        <View style={styles.badge}>
                            <Text style={styles.badgeText}>{unreadCount}</Text>
                        </View>
                    )}
                </View>

                {/* Actions */}
                <View style={styles.headerActions}>
                    <TouchableOpacity
                        style={styles.actionButtonHeader}
                        onPress={handleMarkAllAsRead}
                        disabled={unreadCount === 0}
                    >
                        <MaterialIcons name="mark-email-read" size={20} color="#ec7f13" />
                        <Text style={styles.actionButtonText}>Mark all read</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={styles.actionButtonHeader}
                        onPress={handleClearAll}
                        disabled={notifications.length === 0}
                    >
                        <MaterialIcons name="delete-sweep" size={20} color="#ef4444" />
                        <Text style={[styles.actionButtonText, { color: '#ef4444' }]}>Clear all</Text>
                    </TouchableOpacity>
                </View>
            </View>

            <ScrollView
                style={styles.scrollView}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {/* Quick Stats */}
                <View style={styles.statsContainer}>
                    <LinearGradient
                        colors={['#2f251e', '#382c24']}
                        style={styles.statsCard}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                    >
                        <View style={styles.statItem}>
                            <MaterialIcons name="notifications-active" size={24} color="#ec7f13" />
                            <View>
                                <Text style={styles.statValue}>{notifications.length}</Text>
                                <Text style={styles.statLabel}>Total</Text>
                            </View>
                        </View>
                        <View style={styles.statDivider} />
                        <View style={styles.statItem}>
                            <MaterialIcons name="mark-email-unread" size={24} color="#10b981" />
                            <View>
                                <Text style={styles.statValue}>{unreadCount}</Text>
                                <Text style={styles.statLabel}>Unread</Text>
                            </View>
                        </View>
                    </LinearGradient>
                </View>

                {/* Notifications List */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Recent Notifications</Text>
                    {notifications.length > 0 ? (
                        notifications.map(renderNotificationItem)
                    ) : (
                        <View style={styles.emptyState}>
                            <MaterialIcons name="notifications-off" size={64} color="#4b5563" />
                            <Text style={styles.emptyStateTitle}>No Notifications</Text>
                            <Text style={styles.emptyStateText}>
                                You're all caught up! Check back later for updates.
                            </Text>
                        </View>
                    )}
                </View>

                {/* Notification Settings */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Notification Settings</Text>
                    {renderSettingsItem('Order Updates', 'orderUpdates', 'restaurant')}
                    {renderSettingsItem('Promotions', 'promotions', 'local-offer')}
                    {renderSettingsItem('Delivery Updates', 'deliveryUpdates', 'delivery-dining')}
                    {renderSettingsItem('Security Alerts', 'securityAlerts', 'security')}
                    {renderSettingsItem('System Updates', 'systemUpdates', 'system-update')}
                </View>

                {/* Help Section */}
                <View style={styles.helpSection}>
                    <View style={styles.helpContent}>
                        <MaterialIcons name="help-outline" size={24} color="#ec7f13" />
                        <View style={styles.helpText}>
                            <Text style={styles.helpTitle}>Need help with notifications?</Text>
                            <Text style={styles.helpDescription}>
                                Adjust your preferences or contact support for assistance.
                            </Text>
                        </View>
                    </View>
                    <TouchableOpacity style={styles.helpButton}>
                        <Text style={styles.helpButtonText}>Get Help</Text>
                    </TouchableOpacity>
                </View>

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
        paddingHorizontal: 16,
        paddingTop: 8,
        paddingBottom: 16,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255, 255, 255, 0.1)',
    },
    headerTop: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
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
        fontSize: 24,
        fontWeight: '800',
        flex: 1,
        marginLeft: 12,
    },
    badge: {
        backgroundColor: '#ef4444',
        minWidth: 20,
        height: 20,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 6,
    },
    badgeText: {
        color: 'white',
        fontSize: 12,
        fontWeight: '700',
    },
    headerActions: {
        flexDirection: 'row',
        gap: 16,
    },
    actionButtonHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingVertical: 8,
        paddingHorizontal: 12,
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: 8,
    },
    actionButtonText: {
        color: '#ec7f13',
        fontSize: 14,
        fontWeight: '600',
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingVertical: 16,
    },
    statsContainer: {
        paddingHorizontal: 16,
        marginBottom: 24,
    },
    statsCard: {
        flexDirection: 'row',
        borderRadius: 16,
        padding: 20,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    statItem: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    statDivider: {
        width: 1,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        marginHorizontal: 20,
    },
    statValue: {
        color: 'white',
        fontSize: 24,
        fontWeight: '800',
    },
    statLabel: {
        color: '#9ca3af',
        fontSize: 14,
        fontWeight: '500',
    },
    section: {
        marginBottom: 32,
    },
    sectionTitle: {
        color: 'white',
        fontSize: 18,
        fontWeight: '700',
        marginBottom: 16,
        paddingHorizontal: 16,
    },
    notificationItem: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        paddingHorizontal: 16,
        paddingVertical: 16,
        backgroundColor: '#2f251e',
        marginBottom: 1,
    },
    unreadNotification: {
        backgroundColor: 'rgba(59, 130, 246, 0.05)',
    },
    notificationIconContainer: {
        position: 'relative',
        marginRight: 12,
    },
    notificationIcon: {
        width: 40,
        height: 40,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    unreadDot: {
        position: 'absolute',
        top: -2,
        right: -2,
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#3b82f6',
        borderWidth: 1,
        borderColor: '#2f251e',
    },
    notificationContent: {
        flex: 1,
    },
    notificationHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 4,
    },
    notificationTitle: {
        color: 'white',
        fontSize: 16,
        fontWeight: '700',
        flex: 1,
        marginRight: 8,
    },
    notificationTime: {
        color: '#9ca3af',
        fontSize: 12,
        fontWeight: '500',
    },
    notificationMessage: {
        color: '#9ca3af',
        fontSize: 14,
        lineHeight: 20,
        marginBottom: 8,
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        marginTop: 4,
    },
    actionText: {
        color: '#ec7f13',
        fontSize: 14,
        fontWeight: '600',
        marginRight: 2,
    },
    moreButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 8,
    },
    emptyState: {
        alignItems: 'center',
        padding: 40,
        backgroundColor: '#2f251e',
        borderRadius: 16,
        marginHorizontal: 16,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.05)',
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
    },
    settingItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 20,
        backgroundColor: '#2f251e',
        marginBottom: 1,
    },
    settingContent: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        marginRight: 16,
    },
    settingIcon: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: 'rgba(236, 127, 19, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    settingTitle: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 2,
    },
    settingDescription: {
        color: '#9ca3af',
        fontSize: 12,
        lineHeight: 16,
    },
    helpSection: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 16,
        backgroundColor: 'rgba(59, 130, 246, 0.05)',
        borderRadius: 16,
        marginHorizontal: 16,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: 'rgba(59, 130, 246, 0.1)',
    },
    helpContent: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        marginRight: 16,
    },
    helpText: {
        flex: 1,
        marginLeft: 12,
    },
    helpTitle: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 2,
    },
    helpDescription: {
        color: '#9ca3af',
        fontSize: 12,
        lineHeight: 16,
    },
    helpButton: {
        backgroundColor: 'rgba(59, 130, 246, 0.2)',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: 'rgba(59, 130, 246, 0.3)',
    },
    helpButtonText: {
        color: '#3b82f6',
        fontSize: 14,
        fontWeight: '600',
    },
    bottomSpacer: {
        height: 32,
    },
});