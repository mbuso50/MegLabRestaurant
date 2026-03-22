// app/(user)/HomeScreen.tsx
import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    ImageBackground,
    SafeAreaView,
    StatusBar,
    Image,
    FlatList,
    ActivityIndicator,
    Platform,
    RefreshControl,
    Alert,
    Dimensions,
    Switch,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { getAuth } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../src/config/firebase';

// Import responsive components
import { ResponsiveGrid } from '../../src/components/ResponsiveGrid';

// Import services
import { ServiceFactory } from '../../src/services/ServiceFactory';
import { MenuItem } from '../../src/types/menu';
import { CartItem } from '../../src/types/cart';

// Import contexts
import { useCart } from '../../src/hooks/useCart';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// ===== TYPES =====
type HomeTab = 'home' | 'category' | 'notifications';

interface Category {
    id: string;
    name: string;
    icon: string;
    color: string;
}

interface FilterChip {
    id: string;
    label: string;
    active: boolean;
}

interface NotificationItem {
    id: string;
    type: 'order' | 'promotion' | 'system';
    title: string;
    message: string;
    time: string;
    status: 'read' | 'unread';
    icon: string;
    iconColor: string;
}

// ===== CONSTANTS =====
const CATEGORIES: Category[] = [
    { id: '1', name: 'All', icon: 'restaurant', color: '#ec7f13' },
    { id: '2', name: 'Braai', icon: 'outdoor-grill', color: '#2f251e' },
    { id: '3', name: 'Bunny Chow', icon: 'lunch-dining', color: '#2f251e' },
    { id: '4', name: 'Main Course', icon: 'restaurant-menu', color: '#2f251e' },
    { id: '5', name: 'Appetizer', icon: 'soup-kitchen', color: '#2f251e' },
    { id: '6', name: 'Dessert', icon: 'cake', color: '#2f251e' },
    { id: '7', name: 'Drinks', icon: 'local-bar', color: '#2f251e' },
    { id: '8', name: 'Traditional', icon: 'set-meal', color: '#2f251e' },
];

const FILTER_CHIPS: FilterChip[] = [
    { id: 'all', label: 'All', active: true },
    { id: 'spicy', label: 'Spicy', active: false },
    { id: 'chicken', label: 'Chicken', active: false },
    { id: 'beef', label: 'Beef', active: false },
    { id: 'bestseller', label: 'Bestseller', active: false },
    { id: 'new', label: 'New', active: false },
];

const PROMO_CAROUSEL = [
    {
        id: '1',
        title: '50% OFF Traditional Dishes',
        description: 'Limited time offer on all traditional South African dishes',
        tag: '50% OFF',
        tagColor: '#ec7f13',
        image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800',
    },
    {
        id: '2',
        title: 'Free Delivery in Joburg',
        description: 'Order over R300 get free delivery in Johannesburg',
        tag: 'Free Delivery',
        tagColor: '#10B981',
        image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae4b?w=800',
    },
];

// ===== MAIN COMPONENT =====
export default function HomeScreen() {
    const router = useRouter();
    const params = useLocalSearchParams();

    // Use cart context
    const cartContext = useCart();
    const { addToCart, getSummary, getTotalItems } = cartContext;

    // Tab state
    const [activeTab, setActiveTab] = useState<HomeTab>('home');
    const [activeCategory, setActiveCategory] = useState('1');
    const [filters, setFilters] = useState<FilterChip[]>(FILTER_CHIPS);

    // Data states
    const [deliveryAddress, setDeliveryAddress] = useState('Loading address...');
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    // Menu data
    const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
    const [popularItems, setPopularItems] = useState<MenuItem[]>([]);
    const [featuredItems, setFeaturedItems] = useState<MenuItem[]>([]);
    const [filteredItems, setFilteredItems] = useState<MenuItem[]>([]);

    // Notifications state
    const [notifications, setNotifications] = useState<NotificationItem[]>([
        {
            id: '1',
            type: 'order',
            title: 'Order Confirmed!',
            message: 'Your Braai Platter has been confirmed',
            time: 'Just now',
            status: 'unread',
            icon: 'check-circle',
            iconColor: '#10b981',
        },
        {
            id: '2',
            type: 'promotion',
            title: 'Special Offer!',
            message: 'Get 20% off your next Bunny Chow order',
            time: '2 hours ago',
            status: 'unread',
            icon: 'local-offer',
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

    // Cart data from context - use getSummary() to get the total
    const cartSummary = getSummary ? getSummary() : { total: 0, itemCount: 0 };
    const cartTotal = cartSummary.total || 0;
    const cartCount = getTotalItems ? getTotalItems() : 0;

    // ===== EFFECTS =====
    useEffect(() => {
        if (params.category) {
            setActiveTab('category');
            const category = CATEGORIES.find(c => c.name === params.category);
            if (category) setActiveCategory(category.id);
        }
    }, [params.category]);

    useEffect(() => {
        loadData();
    }, []);

    // ===== DATA FUNCTIONS =====
    const fetchUserAddress = async () => {
        try {
            const auth = getAuth();
            const user = auth.currentUser;
            if (user) {
                const userDocRef = doc(db, 'users', user.uid);
                const userDoc = await getDoc(userDocRef);
                if (userDoc.exists()) {
                    const userData = userDoc.data();
                    if (userData.address) {
                        const { street, city, province } = userData.address;
                        setDeliveryAddress(`${street}, ${city}, ${province || 'South Africa'}`);
                        return;
                    }
                }
            }
            setDeliveryAddress('123 Vilakazi St, Soweto');
        } catch (error) {
            console.error('Error fetching address:', error);
            setDeliveryAddress('123 Vilakazi St, Soweto');
        }
    };

    const loadData = async (isRefresh = false) => {
        try {
            if (!isRefresh) setLoading(true);

            await fetchUserAddress();

            const menuService = ServiceFactory.getMenuService();
            const allItems = await menuService.getAll();

            if (allItems && allItems.length > 0) {
                setMenuItems(allItems);

                // Popular items - sort by popularity score
                const popular = [...allItems]
                    .sort((a: MenuItem, b: MenuItem) => {
                        // Use viewCount from your database or fallback to orderCount
                        const scoreA = (a.rating || 0) * (a.ratingCount || 0) + (a.orderCount || 0) + (a.popularity || 0);
                        const scoreB = (b.rating || 0) * (b.ratingCount || 0) + (b.orderCount || 0) + (b.popularity || 0);
                        return scoreB - scoreA;
                    })
                    .slice(0, 8);
                setPopularItems(popular);

                // Featured items - check both featured and isAvailable
                const featured = allItems.filter(item => item.featured && item.available !== false).slice(0, 4);
                setFeaturedItems(featured.length > 0 ? featured : allItems.slice(0, 4));

                // Filtered items for category tab
                setFilteredItems(allItems.filter(item => item.available !== false));
            } else {
                // If no items, set empty arrays
                setMenuItems([]);
                setPopularItems([]);
                setFeaturedItems([]);
                setFilteredItems([]);
            }
        } catch (error: any) {
            console.error('Error loading data:', error);
            Alert.alert('Error', 'Failed to load data. Please try again.');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = async () => {
        setRefreshing(true);
        await loadData(true);
    };

    // ===== NAVIGATION FUNCTIONS =====
    const handleTabPress = (tab: HomeTab) => {
        setActiveTab(tab);
    };

    const handleCartPress = () => {
        // Check if CartFlow exists, otherwise use a fallback
        router.push({
            pathname: '/(user)/CartFlow',
        } as any);
    };

    const handleProfilePress = () => {
        router.push({
            pathname: '/(user)/ProfileScreen',
        } as any);
    };

    const handleSearchPress = () => {
        // Check if SearchAndFilter exists, otherwise use a fallback
        router.push({
            pathname: '/(shared)/SearchAndFilter',
        } as any);
    };

    const handleCategoryPress = (categoryId: string, categoryName: string) => {
        setActiveCategory(categoryId);
        setActiveTab('category');

        // Filter items based on category
        if (categoryName === 'All') {
            setFilteredItems(menuItems.filter(item => item.available !== false));
        } else {
            const filtered = menuItems.filter(item => {
                const isAvailable = item.available !== false;
                const matchesCategory = item.category?.toLowerCase().includes(categoryName.toLowerCase()) ||
                    item.name?.toLowerCase().includes(categoryName.toLowerCase());
                return isAvailable && matchesCategory;
            });
            setFilteredItems(filtered);
        }
    };

    const handleFoodItemPress = (itemId: string) => {
        router.push({
            pathname: '/(user)/FoodDetailScreen',
            params: { id: itemId }
        } as any);
    };

    const handleAddToCart = async (item: MenuItem) => {
        try {
            // Create a cart item from menu item - only include valid CartItem properties
            const cartItem: CartItem = {
                id: item.id,
                menuItemId: item.id,
                name: item.name,
                price: item.price,
                quantity: 1,
                image: item.image || item.imageUrl || '',
                description: item.description || '',
                category: item.category || '',
                // Remove invalid properties like preparationTime, ingredients, allergens, customizable
                addedAt: new Date(),
                updatedAt: new Date(),
            };

            await addToCart(cartItem);
            // Show success feedback (optional)
            Alert.alert('Success', `${item.name} added to cart!`, [
                { text: 'OK' }
            ]);
        } catch (error) {
            console.error('Error adding to cart:', error);
            Alert.alert('Error', 'Failed to add item to cart');
        }
    };

    const handleFilterChipPress = (chipId: string) => {
        const updatedFilters = filters.map(filter => ({
            ...filter,
            active: filter.id === chipId,
        }));
        setFilters(updatedFilters);

        if (chipId === 'all') {
            setFilteredItems(menuItems.filter(item => item.available !== false));
        } else {
            const filtered = menuItems.filter(item => {
                const isAvailable = item.available !== false;

                if (chipId === 'spicy') return isAvailable && item.tags?.includes('spicy');
                if (chipId === 'bestseller') return isAvailable && item.tags?.includes('bestseller');
                if (chipId === 'new') return isAvailable && item.tags?.includes('new');
                if (chipId === 'chicken') return isAvailable && (
                    item.name?.toLowerCase().includes('chicken') ||
                    item.description?.toLowerCase().includes('chicken')
                );
                if (chipId === 'beef') return isAvailable && (
                    item.name?.toLowerCase().includes('beef') ||
                    item.description?.toLowerCase().includes('beef')
                );
                return isAvailable;
            });
            setFilteredItems(filtered);
        }
    };

    const handleNotificationPress = (notification: NotificationItem) => {
        if (notification.status === 'unread') {
            setNotifications(prev =>
                prev.map(n =>
                    n.id === notification.id ? { ...n, status: 'read' } : n
                )
            );
        }

        if (notification.type === 'order') {
            router.push({
                pathname: '/(orders)',
            } as any);
        }
    };

    // ===== RENDER FUNCTIONS =====
    const renderTabContent = () => {
        switch (activeTab) {
            case 'home':
                return renderHomeContent();
            case 'category':
                return renderCategoryContent();
            case 'notifications':
                return renderNotificationsContent();
        }
    };

    const renderHomeContent = () => {
        if (loading) return renderLoading();

        return (
            <ScrollView
                style={styles.scrollView}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        colors={['#ec7f13']}
                        tintColor="#ec7f13"
                    />
                }
            >
                {/* Greeting Section */}
                <View style={styles.greetingSection}>
                    <Text style={styles.greetingText}>Sawubona, User!</Text>
                    <Text style={styles.greetingSubtext}>What's cooking today?</Text>
                    <View style={styles.saFlag}>
                        <Text style={{ fontSize: 20 }}>🇿🇦</Text>
                        <Text style={styles.saText}>Proudly South African Cooked meals</Text>
                    </View>
                </View>

                {/* Promo Carousel */}
                <View style={styles.carouselSection}>
                    <Text style={styles.sectionTitle}>Special Deals</Text>
                    <FlatList
                        data={PROMO_CAROUSEL}
                        renderItem={renderPromoItem}
                        keyExtractor={item => item.id}
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.carouselContent}
                    />
                </View>

                {/* Categories */}
                <View style={styles.categoriesSection}>
                    <Text style={styles.sectionTitle}>South African Favorites</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                        {CATEGORIES.map((category) => (
                            <TouchableOpacity
                                key={category.id}
                                style={[
                                    styles.categoryButton,
                                    activeCategory === category.id && styles.categoryButtonActive,
                                    { backgroundColor: activeCategory === category.id ? category.color : '#2f251e' }
                                ]}
                                onPress={() => handleCategoryPress(category.id, category.name)}
                            >
                                <MaterialIcons
                                    name={category.icon as any}
                                    size={20}
                                    color={activeCategory === category.id ? "white" : "#9CA3AF"}
                                />
                                <Text style={[
                                    styles.categoryText,
                                    activeCategory === category.id && styles.categoryTextActive
                                ]}>
                                    {category.name}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>

                {/* Featured Items */}
                {featuredItems.length > 0 && (
                    <View style={styles.popularSection}>
                        <View style={styles.sectionHeader}>
                            <Text style={styles.sectionTitle}>Featured Dishes</Text>
                            <TouchableOpacity onPress={() => handleCategoryPress('1', 'All')}>
                                <Text style={styles.seeAllText}>See All</Text>
                            </TouchableOpacity>
                        </View>
                        <FlatList
                            data={featuredItems}
                            renderItem={renderFoodItem}
                            keyExtractor={item => item.id}
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={{ paddingHorizontal: 16 }}
                        />
                    </View>
                )}

                {/* Popular Items */}
                <View style={styles.popularSection}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Popular Now</Text>
                        <TouchableOpacity onPress={() => handleCategoryPress('1', 'All')}>
                            <Text style={styles.seeAllText}>See All</Text>
                        </TouchableOpacity>
                    </View>
                    {popularItems.length > 0 ? (
                        <ResponsiveGrid columns={{ xs: 2, sm: 2, md: 3, lg: 4 }}>
                            {popularItems.map((item) => (
                                <TouchableOpacity
                                    key={item.id}
                                    style={styles.foodCard}
                                    onPress={() => handleFoodItemPress(item.id)}
                                >
                                    <ImageBackground
                                        source={{ uri: item.image || item.imageUrl || 'https://via.placeholder.com/150' }}
                                        style={styles.foodImage}
                                    >
                                        {(item.rating || 0) > 0 && (
                                            <View style={styles.ratingBadge}>
                                                <MaterialIcons name="star" size={14} color="#F59E0B" />
                                                <Text style={styles.ratingText}>{(item.rating || 0).toFixed(1)}</Text>
                                            </View>
                                        )}
                                    </ImageBackground>
                                    <View style={styles.foodInfo}>
                                        <Text style={styles.foodName} numberOfLines={1}>{item.name}</Text>
                                        <Text style={styles.foodDescription} numberOfLines={2}>{item.description}</Text>
                                        <View style={styles.foodPriceRow}>
                                            <Text style={styles.foodPrice}>R{item.price.toFixed(2)}</Text>
                                            <TouchableOpacity
                                                style={styles.addButton}
                                                onPress={() => handleAddToCart(item)}
                                            >
                                                <MaterialIcons name="add" size={20} color="white" />
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                </TouchableOpacity>
                            ))}
                        </ResponsiveGrid>
                    ) : (
                        <View style={styles.emptyState}>
                            <MaterialIcons name="restaurant" size={48} color="#9ca3af" />
                            <Text style={styles.emptyStateText}>No items available</Text>
                        </View>
                    )}
                </View>
            </ScrollView>
        );
    };

    const renderCategoryContent = () => {
        return (
            <>
                {/* Filter Chips */}
                <View style={styles.filterChipsContainer}>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                        {filters.map(chip => (
                            <TouchableOpacity
                                key={chip.id}
                                style={[styles.filterChip, chip.active && styles.activeFilterChip]}
                                onPress={() => handleFilterChipPress(chip.id)}
                            >
                                <Text style={[styles.filterChipText, chip.active && styles.activeFilterChipText]}>
                                    {chip.label}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>

                {/* Items List */}
                {filteredItems.length > 0 ? (
                    <FlatList
                        data={filteredItems}
                        renderItem={renderCategoryItem}
                        keyExtractor={item => item.id}
                        contentContainerStyle={styles.itemsContainer}
                        showsVerticalScrollIndicator={false}
                    />
                ) : (
                    <View style={styles.emptyState}>
                        <MaterialIcons name="search-off" size={48} color="#9ca3af" />
                        <Text style={styles.emptyStateText}>No items found</Text>
                    </View>
                )}
            </>
        );
    };

    const renderNotificationsContent = () => {
        const unreadCount = notifications.filter(n => n.status === 'unread').length;

        return (
            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                {/* Stats */}
                <View style={styles.statsContainer}>
                    <LinearGradient colors={['#2f251e', '#382c24']} style={styles.statsCard}>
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
                <Text style={styles.sectionTitle}>Recent Notifications</Text>
                {notifications.map(renderNotificationItem)}

                {/* Settings */}
                <Text style={styles.sectionTitle}>Notification Settings</Text>
                {Object.entries(notificationSettings).map(([key, value]) => (
                    <View key={key} style={styles.settingItem}>
                        <Text style={styles.settingTitle}>
                            {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                        </Text>
                        <Switch
                            value={value}
                            onValueChange={(newValue) => {
                                setNotificationSettings(prev => ({
                                    ...prev,
                                    [key]: newValue
                                }));
                            }}
                            trackColor={{ false: '#767577', true: '#ec7f13' }}
                        />
                    </View>
                ))}
            </ScrollView>
        );
    };

    const renderPromoItem = ({ item }: { item: any }) => (
        <View style={styles.promoCard}>
            <ImageBackground source={{ uri: item.image }} style={styles.promoImage}>
                <View style={styles.promoOverlay}>
                    <View style={[styles.promoTag, { backgroundColor: item.tagColor }]}>
                        <Text style={styles.promoTagText}>{item.tag}</Text>
                    </View>
                    <Text style={styles.promoTitle}>{item.title}</Text>
                    <Text style={styles.promoDescription}>{item.description}</Text>
                </View>
            </ImageBackground>
        </View>
    );

    const renderFoodItem = ({ item }: { item: MenuItem }) => (
        <TouchableOpacity
            style={styles.foodCard}
            onPress={() => handleFoodItemPress(item.id)}
        >
            <ImageBackground
                source={{ uri: item.image || item.imageUrl || 'https://via.placeholder.com/150' }}
                style={styles.foodImage}
            >
                {(item.rating || 0) > 0 && (
                    <View style={styles.ratingBadge}>
                        <MaterialIcons name="star" size={14} color="#F59E0B" />
                        <Text style={styles.ratingText}>{(item.rating || 0).toFixed(1)}</Text>
                    </View>
                )}
            </ImageBackground>
            <View style={styles.foodInfo}>
                <Text style={styles.foodName} numberOfLines={1}>{item.name}</Text>
                <Text style={styles.foodDescription} numberOfLines={2}>{item.description}</Text>
                <View style={styles.foodPriceRow}>
                    <Text style={styles.foodPrice}>R{item.price.toFixed(2)}</Text>
                    <TouchableOpacity style={styles.addButton} onPress={() => handleAddToCart(item)}>
                        <MaterialIcons name="add" size={20} color="white" />
                    </TouchableOpacity>
                </View>
            </View>
        </TouchableOpacity>
    );

    const renderCategoryItem = ({ item }: { item: MenuItem }) => (
        <View style={styles.itemCard}>
            <TouchableOpacity style={styles.itemContent} onPress={() => handleFoodItemPress(item.id)}>
                <Image
                    source={{ uri: item.image || item.imageUrl || 'https://via.placeholder.com/150' }}
                    style={styles.itemImage}
                />
                <View style={styles.itemDetails}>
                    <Text style={styles.itemName}>{item.name}</Text>
                    <Text style={styles.itemDescription}>{item.description}</Text>
                    <View style={styles.itemFooter}>
                        <Text style={styles.itemPrice}>R{item.price.toFixed(2)}</Text>
                        <TouchableOpacity style={styles.addButton} onPress={() => handleAddToCart(item)}>
                            <MaterialIcons name="add" size={20} color="white" />
                        </TouchableOpacity>
                    </View>
                </View>
            </TouchableOpacity>
        </View>
    );

    const renderNotificationItem = (notification: NotificationItem) => (
        <TouchableOpacity
            key={notification.id}
            style={[styles.notificationItem, notification.status === 'unread' && styles.unreadNotification]}
            onPress={() => handleNotificationPress(notification)}
        >
            <View style={[styles.notificationIcon, { backgroundColor: `${notification.iconColor}20` }]}>
                <MaterialIcons name={notification.icon as any} size={20} color={notification.iconColor} />
            </View>
            <View style={styles.notificationContent}>
                <Text style={styles.notificationTitle}>{notification.title}</Text>
                <Text style={styles.notificationMessage}>{notification.message}</Text>
                <Text style={styles.notificationTime}>{notification.time}</Text>
            </View>
        </TouchableOpacity>
    );

    const renderLoading = () => (
        <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#ec7f13" />
            <Text style={styles.loadingText}>Loading delicious meals...</Text>
        </View>
    );

    // ===== STYLES =====
    const styles = StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: '#221910',
        },
        topAppBar: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: 16,
            paddingTop: Platform.OS === 'ios' ? 50 : 30,
            paddingBottom: 12,
        },
        locationContainer: {
            flex: 1,
        },
        locationRow: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 4,
        },
        locationText: {
            color: 'white',
            fontSize: 14,
            fontWeight: '700',
            flex: 1,
        },
        rightIcons: {
            flexDirection: 'row',
            gap: 12,
        },
        iconButton: {
            width: 40,
            height: 40,
            borderRadius: 20,
            backgroundColor: '#2f251e',
            justifyContent: 'center',
            alignItems: 'center',
        },
        searchContainer: {
            paddingHorizontal: 16,
            paddingBottom: 16,
        },
        searchBar: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: '#2f251e',
            borderRadius: 12,
            paddingHorizontal: 16,
            height: 48,
        },
        searchInput: {
            flex: 1,
            color: 'white',
            fontSize: 16,
            marginLeft: 12,
        },
        // Tabs
        tabBar: {
            flexDirection: 'row',
            paddingHorizontal: 16,
            paddingVertical: 12,
            borderBottomWidth: 1,
            borderBottomColor: 'rgba(255, 255, 255, 0.1)',
        },
        tabButton: {
            flex: 1,
            alignItems: 'center',
            paddingVertical: 8,
            borderBottomWidth: 2,
            borderBottomColor: 'transparent',
        },
        tabButtonActive: {
            borderBottomColor: '#ec7f13',
        },
        tabText: {
            color: '#9ca3af',
            fontSize: 14,
            fontWeight: '600',
        },
        tabTextActive: {
            color: '#ec7f13',
        },
        // Content
        scrollView: {
            flex: 1,
        },
        greetingSection: {
            paddingHorizontal: 16,
            paddingBottom: 20,
        },
        greetingText: {
            color: '#9CA3AF',
            fontSize: 14,
            fontWeight: '600',
        },
        greetingSubtext: {
            color: 'white',
            fontSize: 24,
            fontWeight: '800',
            marginBottom: 12,
        },
        saFlag: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            paddingHorizontal: 12,
            paddingVertical: 6,
            borderRadius: 8,
            alignSelf: 'flex-start',
            gap: 6,
        },
        saText: {
            color: '#ec7f13',
            fontSize: 12,
            fontWeight: '600',
        },
        sectionTitle: {
            color: 'white',
            fontSize: 18,
            fontWeight: '700',
            marginBottom: 12,
            paddingHorizontal: 16,
        },
        carouselSection: {
            marginBottom: 24,
        },
        carouselContent: {
            paddingHorizontal: 16,
            gap: 16,
        },
        promoCard: {
            width: SCREEN_WIDTH * 0.85,
            height: 180,
            borderRadius: 20,
            overflow: 'hidden',
        },
        promoImage: {
            width: '100%',
            height: '100%',
        },
        promoOverlay: {
            flex: 1,
            backgroundColor: 'rgba(0, 0, 0, 0.6)',
            padding: 16,
            justifyContent: 'space-between',
        },
        promoTag: {
            alignSelf: 'flex-start',
            paddingHorizontal: 12,
            paddingVertical: 6,
            borderRadius: 6,
        },
        promoTagText: {
            color: 'white',
            fontWeight: '700',
            fontSize: 12,
        },
        promoTitle: {
            color: 'white',
            fontWeight: '700',
            fontSize: 16,
        },
        promoDescription: {
            color: '#D1D5DB',
            fontSize: 12,
        },
        categoriesSection: {
            marginBottom: 24,
        },
        categoryButton: {
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: 12,
            paddingVertical: 10,
            borderRadius: 20,
            gap: 8,
            marginHorizontal: 4,
        },
        categoryButtonActive: {
            shadowColor: '#ec7f13',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 8,
        },
        categoryText: {
            color: '#9CA3AF',
            fontSize: 12,
            fontWeight: '600',
        },
        categoryTextActive: {
            color: 'white',
        },
        popularSection: {
            marginBottom: 24,
        },
        sectionHeader: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingHorizontal: 16,
            marginBottom: 12,
        },
        seeAllText: {
            color: '#ec7f13',
            fontSize: 14,
            fontWeight: '600',
        },
        foodCard: {
            width: 160,
            backgroundColor: '#2f251e',
            borderRadius: 16,
            overflow: 'hidden',
            marginHorizontal: 8,
        },
        foodImage: {
            width: '100%',
            height: 150,
        },
        ratingBadge: {
            position: 'absolute',
            bottom: 8,
            left: 8,
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            paddingHorizontal: 8,
            paddingVertical: 4,
            borderRadius: 8,
            gap: 2,
        },
        ratingText: {
            fontWeight: '700',
            color: '#1F2937',
            fontSize: 12,
        },
        foodInfo: {
            padding: 12,
        },
        foodName: {
            color: 'white',
            fontSize: 14,
            fontWeight: '700',
            marginBottom: 4,
        },
        foodDescription: {
            color: '#9CA3AF',
            fontSize: 12,
            marginBottom: 8,
        },
        foodPriceRow: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
        },
        foodPrice: {
            color: '#ec7f13',
            fontSize: 16,
            fontWeight: '700',
        },
        addButton: {
            width: 32,
            height: 32,
            borderRadius: 16,
            backgroundColor: '#ec7f13',
            justifyContent: 'center',
            alignItems: 'center',
        },
        // Category Tab
        filterChipsContainer: {
            paddingHorizontal: 16,
            paddingVertical: 12,
            borderBottomWidth: 1,
            borderBottomColor: 'rgba(255, 255, 255, 0.1)',
        },
        filterChip: {
            paddingHorizontal: 16,
            paddingVertical: 8,
            borderRadius: 20,
            backgroundColor: '#393028',
            marginHorizontal: 4,
        },
        activeFilterChip: {
            backgroundColor: '#ec7f13',
        },
        filterChipText: {
            color: 'white',
            fontSize: 14,
        },
        activeFilterChipText: {
            fontWeight: '600',
        },
        itemsContainer: {
            padding: 16,
            gap: 16,
        },
        itemCard: {
            backgroundColor: '#2a2016',
            borderRadius: 16,
            padding: 12,
        },
        itemContent: {
            flexDirection: 'row',
            gap: 12,
        },
        itemImage: {
            width: 80,
            height: 80,
            borderRadius: 12,
        },
        itemDetails: {
            flex: 1,
        },
        itemName: {
            color: 'white',
            fontSize: 16,
            fontWeight: '700',
            marginBottom: 4,
        },
        itemDescription: {
            color: '#9ca3af',
            fontSize: 14,
            marginBottom: 8,
        },
        itemFooter: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
        },
        itemPrice: {
            color: '#ec7f13',
            fontSize: 16,
            fontWeight: '700',
        },
        // Notifications Tab
        statsContainer: {
            paddingHorizontal: 16,
            marginBottom: 24,
        },
        statsCard: {
            flexDirection: 'row',
            borderRadius: 16,
            padding: 20,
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
        },
        statValue: {
            color: 'white',
            fontSize: 24,
            fontWeight: '800',
        },
        statLabel: {
            color: '#9ca3af',
            fontSize: 14,
        },
        notificationItem: {
            flexDirection: 'row',
            alignItems: 'flex-start',
            padding: 16,
            backgroundColor: '#2f251e',
            marginBottom: 1,
        },
        unreadNotification: {
            backgroundColor: 'rgba(59, 130, 246, 0.05)',
        },
        notificationIcon: {
            width: 40,
            height: 40,
            borderRadius: 12,
            justifyContent: 'center',
            alignItems: 'center',
            marginRight: 12,
        },
        notificationContent: {
            flex: 1,
        },
        notificationTitle: {
            color: 'white',
            fontSize: 16,
            fontWeight: '700',
            marginBottom: 4,
        },
        notificationMessage: {
            color: '#9ca3af',
            fontSize: 14,
            marginBottom: 4,
        },
        notificationTime: {
            color: '#9ca3af',
            fontSize: 12,
        },
        settingItem: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: 16,
            backgroundColor: '#2f251e',
            marginBottom: 1,
        },
        settingTitle: {
            color: 'white',
            fontSize: 16,
        },
        // Common
        loadingContainer: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
        },
        loadingText: {
            color: '#ec7f13',
            marginTop: 16,
        },
        emptyState: {
            alignItems: 'center',
            padding: 40,
        },
        emptyStateText: {
            color: '#9ca3af',
            marginTop: 16,
            fontSize: 16,
        },
    });

    // ===== RENDER =====
    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#221910" />

            {/* Top App Bar */}
            <View style={styles.topAppBar}>
                {/* Location */}
                <View style={styles.locationContainer}>
                    <TouchableOpacity>
                        <View style={styles.locationRow}>
                            <MaterialIcons name="location-on" size={16} color="#ec7f13" />
                            <Text style={styles.locationText} numberOfLines={1}>
                                {deliveryAddress}
                            </Text>
                        </View>
                    </TouchableOpacity>
                </View>

                {/* Right Icons */}
                <View style={styles.rightIcons}>
                    <TouchableOpacity style={styles.iconButton} onPress={handleCartPress}>
                        <MaterialIcons name="shopping-bag" size={24} color="white" />
                        {cartCount > 0 && (
                            <View style={{
                                position: 'absolute',
                                top: -5,
                                right: -5,
                                backgroundColor: '#ec7f13',
                                borderRadius: 10,
                                width: 20,
                                height: 20,
                                justifyContent: 'center',
                                alignItems: 'center'
                            }}>
                                <Text style={{ color: 'white', fontSize: 12 }}>{cartCount}</Text>
                            </View>
                        )}
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.iconButton} onPress={handleProfilePress}>
                        <MaterialIcons name="person" size={24} color="white" />
                    </TouchableOpacity>
                </View>
            </View>

            {/* Search Bar */}
            <View style={styles.searchContainer}>
                <TouchableOpacity style={styles.searchBar} onPress={handleSearchPress}>
                    <MaterialIcons name="search" size={20} color="#9CA3AF" />
                    <Text style={styles.searchInput}>Search for food, restaurants...</Text>
                </TouchableOpacity>
            </View>

            {/* Tabs */}
            <View style={styles.tabBar}>
                {(['home', 'category', 'notifications'] as HomeTab[]).map(tab => (
                    <TouchableOpacity
                        key={tab}
                        style={[styles.tabButton, activeTab === tab && styles.tabButtonActive]}
                        onPress={() => handleTabPress(tab)}
                    >
                        <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
                            {tab.charAt(0).toUpperCase() + tab.slice(1)}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            {/* Content */}
            {renderTabContent()}

            {/* Cart Button (when in category tab with items in cart) */}
            {activeTab === 'category' && cartCount > 0 && (
                <LinearGradient
                    colors={['transparent', 'rgba(34, 25, 16, 0.8)', '#221910']}
                    style={{
                        position: 'absolute',
                        bottom: 0,
                        left: 0,
                        right: 0,
                        padding: 16
                    }}
                >
                    <TouchableOpacity
                        style={{
                            backgroundColor: '#ec7f13',
                            borderRadius: 12,
                            padding: 16,
                            flexDirection: 'row',
                            justifyContent: 'space-between',
                            alignItems: 'center'
                        }}
                        onPress={handleCartPress}
                    >
                        <View>
                            <Text style={{ color: 'white', fontSize: 12 }}>Total</Text>
                            <Text style={{ color: 'white', fontSize: 18, fontWeight: '700' }}>
                                R{cartTotal.toFixed(2)}
                            </Text>
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                            <Text style={{ color: 'white', fontSize: 16, fontWeight: '600' }}>
                                View Cart ({cartCount})
                            </Text>
                            <MaterialIcons name="arrow-forward" size={20} color="white" />
                        </View>
                    </TouchableOpacity>
                </LinearGradient>
            )}
        </SafeAreaView>
    );
}