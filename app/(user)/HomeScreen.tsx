import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
    View,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    ImageBackground,
    StatusBar,
    TextInput,
    Image,
    FlatList,
    ActivityIndicator,
    Platform,
    RefreshControl,
    Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';
import { getAuth } from 'firebase/auth';
import { collection, getDocs, query, where, orderBy, limit, startAfter, getDoc, doc } from 'firebase/firestore';
import { db } from '../../src/config/firebase';

// Import responsive components
import { useResponsive } from '../../src/context/ResponsiveContext';
import { ResponsiveContainer } from '../../src/components/ResponsiveContainer';
import { ResponsiveText } from '../../src/components/ResponsiveText';
import { ResponsiveGrid } from '../../src/components/ResponsiveGrid';
import { spacing } from '../../src/utils/responsive';

// Import the menu service
import { fetchMenuItems, fetchPopularItems } from '../../src/services/menuService';
import { MenuItem } from '../../src/types';

// RSA-specific data
const SA_PROVINCES = ['Gauteng', 'KwaZulu-Natal', 'Western Cape', 'Eastern Cape', 'Limpopo', 'Mpumalanga', 'North West', 'Free State', 'Northern Cape'];

const CATEGORIES = [
    { id: '1', name: 'All', icon: 'restaurant', color: '#ec7f13' },
    { id: '2', name: 'Braai', icon: 'outdoor-grill', color: '#2f251e' },
    { id: '3', name: 'Bunny Chow', icon: 'lunch-dining', color: '#2f251e' },
    { id: '4', name: 'Main Course', icon: 'restaurant-menu', color: '#2f251e' },
    { id: '5', name: 'Appetizer', icon: 'soup-kitchen', color: '#2f251e' },
    { id: '6', name: 'Dessert', icon: 'cake', color: '#2f251e' },
    { id: '7', name: 'Drinks', icon: 'local-bar', color: '#2f251e' },
    { id: '8', name: 'Traditional', icon: 'set-meal', color: '#2f251e' },
];

const PROMO_CAROUSEL = [
    {
        id: '1',
        title: '50% OFF Traditional Dishes',
        description: 'Limited time offer on all traditional South African dishes',
        tag: '50% OFF',
        tagColor: '#ec7f13',
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCcc6CodOE9-S4m6lSkaSk-B0YgaHfXYHzE5Hd1zGE6YeZBX53QK_xmsn5p36rvuDhSzOZc4MT0luA4k3xkvXhkv0fUvIn5qHYwu-Bq4bdlq44h4dwAdbdRz7xs9pfDus8s4fAZQnbsbCNL9H1VWELht0fs0nQjlcPjLx2QaoYbyktYrPc3The9t1ZZLQw1b0TJFtHirllVpiIsHmKGwW0bx6w1h4XJg5TJ8VyI28y7FRySFVnpGuwzxs4AeLrGg4uVGO7U0F8Otknl'
    },
    {
        id: '2',
        title: 'Free Delivery in Joburg',
        description: 'Order over R300 get free delivery in Johannesburg',
        tag: 'Free Delivery',
        tagColor: '#10B981',
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCNiBTDRZe-wFqmcppPTDAYbXVQ5ImZdtx23TVM9i6Gh4skt5UIwXN8swLmFtPRLfoTpb3XktHU78qffaiqI3TgcNgBbV1OjOD4e5Gr6BDhOH89BIYsB1QxKzd5e-fmpGMLzkoE2490jQhGnZzN3zliyuswclPPXUo6a8QqpgtKYrCv8Tum-rCKLHiqYsFmvJNm5y9MlF2kon-WasNscJfegv_l8Na3rKYN0G0zKJ8GdZmeYt4euf2-F10HINX83Ej-BrjEQiaaAzMy'
    },
];

export default function HomeScreen() {
    const router = useRouter();
    const { isPhone, scale, verticalScale, windowWidth, isTablet, isLandscape } = useResponsive();

    const [activeCategory, setActiveCategory] = useState('1');
    const [deliveryAddress, setDeliveryAddress] = useState('Loading address...');
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Menu data states
    const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
    const [popularItems, setPopularItems] = useState<MenuItem[]>([]);
    const [featuredItems, setFeaturedItems] = useState<MenuItem[]>([]);
    const [recentOrders, setRecentOrders] = useState<any[]>([]);
    const [lastVisible, setLastVisible] = useState<any>(null);
    const [hasMore, setHasMore] = useState(true);

    // Fetch user's address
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
                    }
                }
            }
        } catch (error) {
            console.log('Could not fetch user address, using default');
            setDeliveryAddress('123 Vilakazi St, Soweto');
        }
    };

    // Fetch menu items from Firestore with proper error handling
    const fetchMenuItemsFromFirestore = async (isRefresh = false) => {
        try {
            if (!isRefresh) {
                setLoading(true);
            }
            setError(null);

            // Fetch all available menu items
            const allItems = await fetchMenuItems({ limit: 20 });

            // If we get items, process them
            if (allItems && allItems.length > 0) {
                setMenuItems(allItems);

                // Get popular items
                const popular = allItems
                    .sort((a, b) => {
                        const scoreA = (a.rating || 0) * (a.ratingCount || 0) + (a.orderCount || 0);
                        const scoreB = (b.rating || 0) * (b.ratingCount || 0) + (b.orderCount || 0);
                        return scoreB - scoreA;
                    })
                    .slice(0, 8);
                setPopularItems(popular);

                // Get featured items
                const featured = allItems.filter(item => item.featured).slice(0, 4);
                setFeaturedItems(featured.length > 0 ? featured : allItems.slice(0, 4));

                // Create recent orders demo
                const demoOrders = allItems.slice(0, 3).map(item => ({
                    id: item.id,
                    name: item.name,
                    date: 'Recently Ordered',
                    price: item.price,
                    image: item.image,
                    rating: item.rating || 0
                }));
                setRecentOrders(demoOrders);
            } else {
                // No items returned
                setError('No menu items available');
                // Show fallback/empty state
            }

        } catch (error: any) {
            console.error('Error fetching menu items:', error);

            if (error.code === 'failed-precondition' || error.message.includes('index')) {
                setError('Database is being optimized. Please try again in a moment.');

                // Don't show alert repeatedly
                if (!isRefresh) {
                    Alert.alert(
                        'Optimizing Database',
                        'Your database is being optimized for better performance. This may take a few moments.',
                        [{ text: 'OK', style: 'default' }]
                    );
                }
            } else {
                setError('Failed to load menu items. Please check your connection.');
            }

        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    // Load data on screen focus
    useFocusEffect(
        useCallback(() => {
            fetchUserAddress();
            fetchMenuItemsFromFirestore();
        }, [])
    );

    useEffect(() => {
        fetchUserAddress();
        fetchMenuItemsFromFirestore();
    }, []);

    const handleCartPress = () => {
        router.push('/(user)/CartScreen');
    };

    const handleProfilePress = () => {
        router.push('/(user)/ProfileScreen');
    };

    const handleNotificationsPress = () => {
        router.push('/(user)/NotificationsScreen');
    };

    const handleSearchPress = () => {
        router.push('/(shared)/SearchScreen');
    };

    const handleCategoryPress = (categoryId: string, categoryName: string) => {
        setActiveCategory(categoryId);
        if (categoryName === 'All') {
            router.push('/(user)/CategoryScreen');
        } else {
            router.push(`/(user)/CategoryScreen?category=${categoryName}`);
        }
    };

    const handleFoodItemPress = (itemId: string) => {
        router.push(`/(user)/FoodDetailScreen?id=${itemId}`);
    };

    const handleReorder = (itemId: string) => {
        router.push(`/(user)/CartScreen?addItem=${itemId}`);
    };

    const handleRefresh = async () => {
        setRefreshing(true);
        await fetchMenuItemsFromFirestore(true);
    };

    // Create responsive styles using useMemo
    const responsiveStyles = useMemo(() => createResponsiveStyles(
        scale,
        verticalScale,
        windowWidth,
        isPhone,
        isTablet,
        isLandscape
    ), [scale, verticalScale, windowWidth, isPhone, isTablet, isLandscape]);

    const renderPromoItem = ({ item }: { item: any }) => (
        <View style={responsiveStyles.promoCard}>
            <ImageBackground
                source={{ uri: item.image }}
                style={responsiveStyles.promoImage}
                imageStyle={responsiveStyles.promoImageStyle}
            >
                <View style={responsiveStyles.promoOverlay}>
                    <View style={[responsiveStyles.promoTag, { backgroundColor: item.tagColor }]}>
                        <ResponsiveText variant="caption" style={responsiveStyles.promoTagText}>{item.tag}</ResponsiveText>
                    </View>
                    <View style={responsiveStyles.promoContent}>
                        <ResponsiveText variant="h5" style={responsiveStyles.promoTitle}>{item.title}</ResponsiveText>
                        <ResponsiveText variant="bodySmall" style={responsiveStyles.promoDescription}>{item.description}</ResponsiveText>
                        <TouchableOpacity style={responsiveStyles.promoButton}>
                            <ResponsiveText variant="bodySmall" style={responsiveStyles.promoButtonText}>Order Now</ResponsiveText>
                            <MaterialIcons name="arrow-forward" size={scale(16)} color="white" />
                        </TouchableOpacity>
                    </View>
                </View>
            </ImageBackground>
        </View>
    );

    const renderFoodItem = ({ item }: { item: MenuItem }) => (
        <TouchableOpacity
            style={responsiveStyles.foodCard}
            onPress={() => handleFoodItemPress(item.id)}
            activeOpacity={0.8}
        >
            <View style={responsiveStyles.foodImageContainer}>
                <ImageBackground
                    source={{ uri: item.image || 'https://via.placeholder.com/150' }}
                    style={responsiveStyles.foodImage}
                    resizeMode="cover"
                >
                    <TouchableOpacity
                        style={responsiveStyles.favoriteButton}
                        onPress={(e) => {
                            e.stopPropagation();
                            // Handle favorite
                        }}
                    >
                        <MaterialIcons name="favorite-border" size={scale(20)} color="white" />
                    </TouchableOpacity>
                    {/* FIXED: Added default value for rating */}
                    {(item.rating || 0) > 0 && (
                        <View style={responsiveStyles.ratingBadge}>
                            <MaterialIcons name="star" size={scale(14)} color="#F59E0B" />
                            <ResponsiveText variant="caption" style={responsiveStyles.ratingText}>
                                {/* FIXED: Added default value for rating */}
                                {(item.rating || 0).toFixed(1)}
                            </ResponsiveText>
                            <ResponsiveText variant="caption" style={responsiveStyles.ratingCount}>
                                ({item.ratingCount || 0})
                            </ResponsiveText>
                        </View>
                    )}
                    {item.featured && (
                        <View style={responsiveStyles.featuredBadge}>
                            <MaterialIcons name="star" size={scale(12)} color="#FFD700" />
                            <ResponsiveText variant="caption" style={responsiveStyles.featuredText}>Featured</ResponsiveText>
                        </View>
                    )}
                    {/* FIXED: Added default value for orderCount */}
                    {(item.orderCount || 0) > 50 && (
                        <View style={responsiveStyles.popularBadge}>
                            <MaterialIcons name="local-fire-department" size={scale(12)} color="#FF6B6B" />
                            <ResponsiveText variant="caption" style={responsiveStyles.popularText}>Popular</ResponsiveText>
                        </View>
                    )}
                </ImageBackground>
            </View>
            <View style={responsiveStyles.foodInfo}>
                <View style={responsiveStyles.foodHeader}>
                    <ResponsiveText variant="bodyLarge" style={responsiveStyles.foodName} numberOfLines={1}>
                        {item.name}
                    </ResponsiveText>
                    <View style={responsiveStyles.categoryChip}>
                        <ResponsiveText variant="caption" style={responsiveStyles.categoryChipText}>
                            {item.category}
                        </ResponsiveText>
                    </View>
                </View>
                <ResponsiveText variant="bodySmall" style={responsiveStyles.foodDescription} numberOfLines={2}>
                    {item.description}
                </ResponsiveText>
                <View style={responsiveStyles.tagsContainer}>
                    <View style={responsiveStyles.provinceTag}>
                        <MaterialIcons name="location-on" size={scale(10)} color="#ec7f13" />
                        <ResponsiveText variant="caption" style={responsiveStyles.provinceText}>
                            {item.province || 'South Africa'}
                        </ResponsiveText>
                    </View>
                    <View style={responsiveStyles.timeTag}>
                        <MaterialIcons name="schedule" size={scale(10)} color="#9CA3AF" />
                        <ResponsiveText variant="caption" style={responsiveStyles.timeText}>
                            {item.preparationTime || 30} min
                        </ResponsiveText>
                    </View>
                    {item.tags && item.tags.slice(0, 1).map((tag, index) => (
                        <View key={index} style={responsiveStyles.dietaryTag}>
                            <ResponsiveText variant="caption" style={responsiveStyles.dietaryTagText}>
                                {tag}
                            </ResponsiveText>
                        </View>
                    ))}
                </View>
                <View style={responsiveStyles.foodPriceRow}>
                    <View>
                        <ResponsiveText variant="bodyLarge" style={responsiveStyles.foodPrice}>
                            R{item.price.toFixed(2)}
                        </ResponsiveText>
                        {/* FIXED: Added default value for calories */}
                        {(item.calories || 0) > 0 && (
                            <ResponsiveText variant="caption" style={responsiveStyles.caloriesText}>
                                {item.calories || 0} kcal
                            </ResponsiveText>
                        )}
                    </View>
                    <TouchableOpacity
                        style={responsiveStyles.addButton}
                        onPress={(e) => {
                            e.stopPropagation();
                            handleReorder(item.id);
                        }}
                        activeOpacity={0.7}
                    >
                        <MaterialIcons name="add" size={scale(20)} color="white" />
                    </TouchableOpacity>
                </View>
            </View>
        </TouchableOpacity>
    );

    const renderRecentOrder = ({ item }: { item: any }) => (
        <TouchableOpacity
            style={responsiveStyles.recentOrderCard}
            onPress={() => handleFoodItemPress(item.id)}
            activeOpacity={0.8}
        >
            <Image
                source={{ uri: item.image || 'https://via.placeholder.com/150' }}
                style={responsiveStyles.recentOrderImage}
                resizeMode="cover"
            />
            <View style={responsiveStyles.recentOrderInfo}>
                <ResponsiveText variant="bodyLarge" style={responsiveStyles.recentOrderName} numberOfLines={1}>
                    {item.name}
                </ResponsiveText>
                <View style={responsiveStyles.recentOrderDetailsRow}>
                    <ResponsiveText variant="bodySmall" style={responsiveStyles.recentOrderDetails}>
                        {item.date}
                    </ResponsiveText>
                    <View style={responsiveStyles.recentOrderRating}>
                        <MaterialIcons name="star" size={scale(12)} color="#F59E0B" />
                        <ResponsiveText variant="caption" style={responsiveStyles.recentOrderRatingText}>
                            {item.rating?.toFixed(1) || '4.5'}
                        </ResponsiveText>
                    </View>
                </View>
                <ResponsiveText variant="bodyLarge" style={responsiveStyles.recentOrderPrice}>
                    R{item.price.toFixed(2)}
                </ResponsiveText>
            </View>
            <TouchableOpacity
                style={responsiveStyles.reorderButton}
                onPress={(e) => {
                    e.stopPropagation();
                    handleReorder(item.id);
                }}
                activeOpacity={0.7}
            >
                <MaterialIcons name="replay" size={scale(16)} color="#ec7f13" />
                <ResponsiveText variant="bodySmall" style={responsiveStyles.reorderButtonText}>Reorder</ResponsiveText>
            </TouchableOpacity>
        </TouchableOpacity>
    );

    const renderEmptyState = () => (
        <View style={responsiveStyles.emptyState}>
            <MaterialIcons name="restaurant" size={scale(64)} color="#9CA3AF" />
            <ResponsiveText variant="h5" style={responsiveStyles.emptyStateTitle}>
                No Menu Items Available
            </ResponsiveText>
            <ResponsiveText variant="body" style={responsiveStyles.emptyStateText}>
                Check back soon for delicious South African dishes!
            </ResponsiveText>
            <TouchableOpacity
                style={responsiveStyles.emptyStateButton}
                onPress={handleRefresh}
            >
                <ResponsiveText variant="body" style={responsiveStyles.emptyStateButtonText}>
                    Refresh
                </ResponsiveText>
            </TouchableOpacity>
        </View>
    );

    if (loading && !refreshing) {
        return (
            <ResponsiveContainer centerContent>
                <ActivityIndicator size="large" color="#ec7f13" />
                <ResponsiveText variant="body" style={responsiveStyles.loadingText}>
                    Loading delicious South African dishes...
                </ResponsiveText>
            </ResponsiveContainer>
        );
    }

    return (
        <View style={responsiveStyles.mainContainer}>
            <StatusBar barStyle="light-content" backgroundColor="#221910" />

            {/* Main Content */}
            <View style={responsiveStyles.container}>
                {/* Top App Bar */}
                <View style={responsiveStyles.topAppBar}>
                    {/* Delivery Location */}
                    <TouchableOpacity
                        style={responsiveStyles.locationContainer}
                        onPress={() => router.push('/(user)/ProfileScreen')}
                    >
                        <View style={responsiveStyles.locationTextContainer}>
                            <ResponsiveText variant="caption" style={responsiveStyles.deliverToText}>
                                Deliver to
                            </ResponsiveText>
                            <View style={responsiveStyles.locationRow}>
                                <MaterialIcons name="location-on" size={scale(16)} color="#ec7f13" />
                                <ResponsiveText variant="bodyLarge" style={responsiveStyles.locationText} numberOfLines={1}>
                                    {deliveryAddress}
                                </ResponsiveText>
                                <MaterialIcons name="expand-more" size={scale(16)} color="#ec7f13" />
                            </View>
                        </View>
                    </TouchableOpacity>

                    {/* Right Icons */}
                    <View style={responsiveStyles.rightIcons}>
                        <TouchableOpacity style={responsiveStyles.iconButton} onPress={handleNotificationsPress}>
                            <MaterialIcons name="notifications" size={scale(24)} color="white" />
                            <View style={responsiveStyles.notificationBadge} />
                        </TouchableOpacity>
                        <TouchableOpacity style={responsiveStyles.iconButton} onPress={handleCartPress}>
                            <MaterialIcons name="shopping-bag" size={scale(24)} color="white" />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Search Bar */}
                <View style={responsiveStyles.searchContainer}>
                    <View style={responsiveStyles.searchBar}>
                        <MaterialIcons name="search" size={scale(20)} color="#9CA3AF" />
                        <TextInput
                            style={responsiveStyles.searchInput}
                            placeholder="Search for bunny chow, braai, bobotie..."
                            placeholderTextColor="#9CA3AF"
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                            onFocus={handleSearchPress}
                            returnKeyType="search"
                        />
                        <TouchableOpacity style={responsiveStyles.filterButton} onPress={handleSearchPress}>
                            <MaterialIcons name="tune" size={scale(20)} color="#9CA3AF" />
                        </TouchableOpacity>
                    </View>
                </View>

                <ScrollView
                    style={responsiveStyles.scrollView}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={responsiveStyles.scrollContent}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={handleRefresh}
                            colors={['#ec7f13']}
                            tintColor="#ec7f13"
                            title="Loading fresh dishes..."
                            titleColor="#ec7f13"
                        />
                    }
                >
                    {/* Greeting Section */}
                    <View style={responsiveStyles.greetingSection}>
                        <ResponsiveText variant="body" style={responsiveStyles.greetingText}>
                            Sawubona, User!
                        </ResponsiveText>
                        <ResponsiveText variant="h4" style={responsiveStyles.greetingSubtext}>
                            What's cooking today?
                        </ResponsiveText>
                        <View style={responsiveStyles.saFlag}>
                            <ResponsiveText variant="h5">🇿🇦</ResponsiveText>
                            <ResponsiveText variant="caption" style={responsiveStyles.saText}>
                                Proudly South African Cooked meals
                            </ResponsiveText>
                        </View>
                    </View>

                    {/* Promo Carousel */}
                    <View style={responsiveStyles.carouselSection}>
                        <ResponsiveText variant="h5" style={responsiveStyles.sectionTitle}>
                            Special Deals
                        </ResponsiveText>
                        <FlatList
                            data={PROMO_CAROUSEL}
                            renderItem={renderPromoItem}
                            keyExtractor={item => item.id}
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={responsiveStyles.carouselContent}
                            snapToInterval={windowWidth * 0.85 + scale(16)}
                            decelerationRate="fast"
                        />
                    </View>

                    {/* Categories */}
                    <View style={responsiveStyles.categoriesSection}>
                        <ResponsiveText variant="h5" style={responsiveStyles.sectionTitle}>
                            South African Favorites
                        </ResponsiveText>
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={responsiveStyles.categoriesContent}
                        >
                            {CATEGORIES.map((category) => (
                                <TouchableOpacity
                                    key={category.id}
                                    style={[
                                        responsiveStyles.categoryButton,
                                        activeCategory === category.id && responsiveStyles.categoryButtonActive,
                                        { backgroundColor: activeCategory === category.id ? category.color : '#2f251e' }
                                    ]}
                                    onPress={() => handleCategoryPress(category.id, category.name)}
                                    activeOpacity={0.7}
                                >
                                    <MaterialIcons
                                        name={category.icon as any}
                                        size={scale(20)}
                                        color={activeCategory === category.id ? "white" : "#9CA3AF"}
                                    />
                                    <ResponsiveText
                                        variant="caption"
                                        style={[
                                            responsiveStyles.categoryText,
                                            activeCategory === category.id && responsiveStyles.categoryTextActive
                                        ]}
                                    >
                                        {category.name}
                                    </ResponsiveText>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>

                    {/* Featured Items */}
                    {featuredItems.length > 0 ? (
                        <View style={responsiveStyles.popularSection}>
                            <View style={responsiveStyles.sectionHeader}>
                                <ResponsiveText variant="h5" style={responsiveStyles.sectionTitle}>
                                    Featured Dishes
                                </ResponsiveText>
                                <TouchableOpacity onPress={() => router.push('/(user)/CategoryScreen?category=featured')}>
                                    <ResponsiveText variant="body" style={responsiveStyles.seeAllText}>
                                        See All
                                    </ResponsiveText>
                                </TouchableOpacity>
                            </View>
                            <FlatList
                                data={featuredItems}
                                renderItem={renderFoodItem}
                                keyExtractor={item => item.id}
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                contentContainerStyle={responsiveStyles.horizontalListContent}
                                snapToInterval={windowWidth * 0.65 + scale(16)}
                                decelerationRate="fast"
                            />
                        </View>
                    ) : null}

                    {/* Popular Items */}
                    <View style={responsiveStyles.popularSection}>
                        <View style={responsiveStyles.sectionHeader}>
                            <ResponsiveText variant="h5" style={responsiveStyles.sectionTitle}>
                                Popular Now
                            </ResponsiveText>
                            <TouchableOpacity onPress={() => router.push('/(user)/CategoryScreen')}>
                                <ResponsiveText variant="body" style={responsiveStyles.seeAllText}>
                                    See All
                                </ResponsiveText>
                            </TouchableOpacity>
                        </View>

                        {popularItems.length > 0 ? (
                            <ResponsiveGrid
                                columns={{
                                    xs: 2,
                                    sm: 2,
                                    md: isLandscape ? 4 : 3,
                                    lg: isLandscape ? 5 : 4,
                                    xl: 5,
                                }}
                                spacing={isTablet ? "lg" : "md"}
                                itemMinWidth={isPhone ? 140 : 160}
                            >
                                {popularItems.map((item) => (
                                    <TouchableOpacity
                                        key={item.id}
                                        style={responsiveStyles.foodCard}
                                        onPress={() => handleFoodItemPress(item.id)}
                                    >
                                        <View style={responsiveStyles.foodImageContainer}>
                                            <ImageBackground
                                                source={{ uri: item.image || 'https://via.placeholder.com/150' }}
                                                style={responsiveStyles.foodImage}
                                            >
                                                {/* FIXED: Added default value for rating */}
                                                {(item.rating || 0) > 0 && (
                                                    <View style={responsiveStyles.ratingBadge}>
                                                        <MaterialIcons name="star" size={scale(14)} color="#F59E0B" />
                                                        <ResponsiveText variant="caption" style={responsiveStyles.ratingText}>
                                                            {/* FIXED: Added default value for rating */}
                                                            {(item.rating || 0).toFixed(1)}
                                                        </ResponsiveText>
                                                    </View>
                                                )}
                                            </ImageBackground>
                                        </View>
                                        <View style={responsiveStyles.foodInfo}>
                                            <View>
                                                <ResponsiveText variant="bodyLarge" style={responsiveStyles.foodName} numberOfLines={1}>
                                                    {item.name}
                                                </ResponsiveText>
                                                <ResponsiveText variant="bodySmall" style={responsiveStyles.foodDescription} numberOfLines={2}>
                                                    {item.description}
                                                </ResponsiveText>
                                                <View style={responsiveStyles.tagsContainer}>
                                                    <View style={responsiveStyles.provinceTag}>
                                                        <ResponsiveText variant="caption" style={responsiveStyles.provinceText}>
                                                            {item.province || 'South Africa'}
                                                        </ResponsiveText>
                                                    </View>
                                                </View>
                                            </View>
                                            <View style={responsiveStyles.foodPriceRow}>
                                                <ResponsiveText variant="bodyLarge" style={responsiveStyles.foodPrice}>
                                                    R{item.price.toFixed(2)}
                                                </ResponsiveText>
                                                <TouchableOpacity
                                                    style={responsiveStyles.addButton}
                                                    onPress={() => handleReorder(item.id)}
                                                >
                                                    <MaterialIcons name="add" size={scale(20)} color="white" />
                                                </TouchableOpacity>
                                            </View>
                                        </View>
                                    </TouchableOpacity>
                                ))}
                            </ResponsiveGrid>
                        ) : (
                            renderEmptyState()
                        )}
                    </View>

                    {/* Recent Orders */}
                    {recentOrders.length > 0 && (
                        <View style={responsiveStyles.recentOrderSection}>
                            <View style={responsiveStyles.sectionHeader}>
                                <ResponsiveText variant="h5" style={responsiveStyles.sectionTitle}>
                                    Your Recent Orders
                                </ResponsiveText>
                                <TouchableOpacity onPress={() => router.push('/(orders)/OrderHistoryScreen')}>
                                    <ResponsiveText variant="body" style={responsiveStyles.seeAllText}>
                                        View History
                                    </ResponsiveText>
                                </TouchableOpacity>
                            </View>
                            <FlatList
                                data={recentOrders}
                                renderItem={renderRecentOrder}
                                keyExtractor={item => item.id}
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                contentContainerStyle={responsiveStyles.horizontalListContent}
                            />
                        </View>
                    )}

                    {/* Bottom Spacer */}
                    <View style={responsiveStyles.bottomSpacer} />
                </ScrollView>

                {/* Bottom Navigation */}
                <View style={responsiveStyles.bottomNav}>
                    <TouchableOpacity style={responsiveStyles.navButtonActive}>
                        <MaterialIcons name="home" size={scale(26)} color="#ec7f13" />
                        <ResponsiveText variant="caption" style={responsiveStyles.navTextActive}>Home</ResponsiveText>
                    </TouchableOpacity>

                    <TouchableOpacity style={responsiveStyles.navButton} onPress={handleSearchPress}>
                        <MaterialIcons name="search" size={scale(26)} color="#9CA3AF" />
                        <ResponsiveText variant="caption" style={responsiveStyles.navText}>Search</ResponsiveText>
                    </TouchableOpacity>

                    <TouchableOpacity style={responsiveStyles.navButton} onPress={() => router.push('/(orders)/OrderDetailScreen')}>
                        <MaterialIcons name="receipt-long" size={scale(26)} color="#9CA3AF" />
                        <ResponsiveText variant="caption" style={responsiveStyles.navText}>Orders</ResponsiveText>
                    </TouchableOpacity>

                    <TouchableOpacity style={responsiveStyles.navButton} onPress={handleProfilePress}>
                        <MaterialIcons name="person" size={scale(26)} color="#9CA3AF" />
                        <ResponsiveText variant="caption" style={responsiveStyles.navText}>Profile</ResponsiveText>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}

function createResponsiveStyles(
    scale: (size: number) => number,
    verticalScale: (size: number) => number,
    windowWidth: number,
    isPhone: boolean,
    isTablet: boolean,
    isLandscape: boolean
) {
    return StyleSheet.create({
        mainContainer: {
            flex: 1,
            backgroundColor: '#221910',
        },
        container: {
            flex: 1,
            backgroundColor: '#221910',
            paddingTop: Platform.OS === 'ios' ? verticalScale(40) : verticalScale(20),
        },
        loadingContainer: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
        },
        loadingText: {
            color: '#ec7f13',
            marginTop: scale(16),
            textAlign: 'center',
        },
        topAppBar: {
            flexDirection: 'row' as const,
            alignItems: 'center' as const,
            justifyContent: 'space-between' as const,
            paddingHorizontal: scale(isPhone ? 16 : 24),
            paddingTop: scale(12),
            paddingBottom: scale(12),
        },
        locationContainer: {
            flex: 1,
        },
        locationTextContainer: {
            flexDirection: 'column' as const,
        },
        deliverToText: {
            color: '#ec7f13',
            fontWeight: '700' as const,
            textTransform: 'uppercase' as const,
            letterSpacing: 0.5,
            fontSize: scale(10),
        },
        locationRow: {
            flexDirection: 'row' as const,
            alignItems: 'center' as const,
            marginTop: scale(2),
            gap: scale(4),
        },
        locationText: {
            color: 'white',
            fontWeight: '700' as const,
            fontSize: scale(14),
            flex: 1,
        },
        rightIcons: {
            flexDirection: 'row' as const,
            alignItems: 'center' as const,
            gap: scale(12),
        },
        iconButton: {
            width: scale(40),
            height: scale(40),
            borderRadius: scale(20),
            backgroundColor: '#2f251e',
            justifyContent: 'center' as const,
            alignItems: 'center' as const,
            position: 'relative' as const,
        },
        notificationBadge: {
            position: 'absolute' as const,
            top: scale(8),
            right: scale(8),
            width: scale(8),
            height: scale(8),
            borderRadius: scale(4),
            backgroundColor: '#ec7f13',
            borderWidth: 1,
            borderColor: '#221910',
        },
        searchContainer: {
            paddingHorizontal: scale(isPhone ? 16 : 24),
            paddingBottom: scale(16),
        },
        searchBar: {
            flexDirection: 'row' as const,
            alignItems: 'center' as const,
            backgroundColor: '#2f251e',
            borderRadius: scale(12),
            paddingHorizontal: scale(16),
            height: scale(48),
            borderWidth: 1,
            borderColor: 'rgba(255, 255, 255, 0.1)',
        },
        searchInput: {
            flex: 1,
            color: 'white',
            fontSize: scale(16),
            marginLeft: scale(12),
            height: '100%',
            fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
        },
        filterButton: {
            padding: scale(8),
        },
        scrollView: {
            flex: 1,
        },
        scrollContent: {
            paddingBottom: scale(100),
        },
        greetingSection: {
            paddingHorizontal: scale(isPhone ? 16 : 24),
            paddingBottom: scale(20),
        },
        greetingText: {
            color: '#9CA3AF',
            fontWeight: '600' as const,
            marginBottom: scale(4),
            fontSize: scale(14),
        },
        greetingSubtext: {
            color: 'white',
            fontWeight: '800' as const,
            marginBottom: scale(12),
            fontSize: scale(24),
        },
        saFlag: {
            flexDirection: 'row' as const,
            alignItems: 'center' as const,
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            paddingHorizontal: scale(12),
            paddingVertical: scale(6),
            borderRadius: scale(8),
            alignSelf: 'flex-start' as const,
            gap: scale(6),
        },
        saText: {
            color: '#ec7f13',
            fontWeight: '600' as const,
            fontSize: scale(12),
        },
        carouselSection: {
            marginBottom: scale(24),
        },
        sectionTitle: {
            color: 'white',
            fontWeight: '700' as const,
            marginBottom: scale(12),
            paddingHorizontal: scale(isPhone ? 16 : 24),
            fontSize: scale(18),
        },
        carouselContent: {
            paddingHorizontal: scale(isPhone ? 16 : 24),
            gap: scale(16),
        },
        promoCard: {
            width: windowWidth * (isTablet ? 0.75 : 0.85),
            height: isTablet ? verticalScale(200) : verticalScale(180),
            borderRadius: scale(20),
            overflow: 'hidden' as const,
        },
        promoImage: {
            width: '100%',
            height: '100%',
        },
        promoImageStyle: {
            borderRadius: scale(20),
        },
        promoOverlay: {
            flex: 1,
            backgroundColor: 'rgba(0, 0, 0, 0.6)',
            padding: scale(16),
            justifyContent: 'space-between' as const,
        },
        promoTag: {
            alignSelf: 'flex-start' as const,
            paddingHorizontal: scale(12),
            paddingVertical: scale(6),
            borderRadius: scale(6),
            marginBottom: scale(8),
        },
        promoTagText: {
            color: 'white',
            fontWeight: '700' as const,
            fontSize: scale(12),
        },
        promoContent: {
            flex: 1,
            justifyContent: 'flex-end' as const,
        },
        promoTitle: {
            color: 'white',
            fontWeight: '700' as const,
            marginBottom: scale(4),
            fontSize: scale(16),
        },
        promoDescription: {
            color: '#D1D5DB',
            marginBottom: scale(12),
            fontSize: scale(12),
            lineHeight: scale(16),
        },
        promoButton: {
            flexDirection: 'row' as const,
            alignItems: 'center' as const,
            alignSelf: 'flex-start' as const,
            paddingVertical: scale(8),
        },
        promoButtonText: {
            color: 'white',
            fontWeight: '700' as const,
            marginRight: scale(4),
            fontSize: scale(12),
        },
        categoriesSection: {
            marginBottom: scale(24),
        },
        categoriesContent: {
            paddingHorizontal: scale(isPhone ? 16 : 24),
            gap: scale(8),
        },
        categoryButton: {
            flexDirection: 'row' as const,
            alignItems: 'center' as const,
            paddingHorizontal: scale(isPhone ? 12 : 16),
            paddingVertical: scale(10),
            borderRadius: scale(20),
            gap: scale(8),
        },
        categoryButtonActive: {
            shadowColor: '#ec7f13',
            shadowOffset: { width: 0, height: scale(4) },
            shadowOpacity: 0.3,
            shadowRadius: scale(8),
            elevation: 8,
        },
        categoryText: {
            color: '#9CA3AF',
            fontWeight: '600' as const,
            fontSize: scale(12),
        },
        categoryTextActive: {
            color: 'white',
            fontWeight: '700' as const,
        },
        popularSection: {
            marginBottom: scale(24),
        },
        sectionHeader: {
            flexDirection: 'row' as const,
            justifyContent: 'space-between' as const,
            alignItems: 'center' as const,
            paddingHorizontal: scale(isPhone ? 16 : 24),
            marginBottom: scale(12),
        },
        seeAllText: {
            color: '#ec7f13',
            fontWeight: '600' as const,
            fontSize: scale(14),
        },
        horizontalListContent: {
            paddingHorizontal: scale(isPhone ? 16 : 24),
            gap: scale(16),
        },

        // Grid styles for the Popular Items section
        gridColumnWrapper: {
            justifyContent: 'flex-start',
            gap: scale(12),
            marginBottom: scale(12),
        },
        gridContent: {
            paddingHorizontal: scale(isPhone ? 16 : 24),
        },
        gridFoodCard: {
            backgroundColor: '#2f251e',
            borderRadius: scale(12),
            overflow: 'hidden' as const,
            borderWidth: 1,
            borderColor: 'rgba(255, 255, 255, 0.1)',
            flex: 1,
            marginHorizontal: scale(6),
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
            elevation: 3,
        },
        gridFoodImageContainer: {
            height: verticalScale(120),
            position: 'relative' as const,
        },
        gridFoodImage: {
            width: '100%',
            height: '100%',
        },
        gridFoodInfo: {
            padding: scale(10),
            flex: 1,
        },
        gridFoodName: {
            color: 'white',
            fontWeight: '700' as const,
            marginBottom: scale(4),
            fontSize: scale(13),
        },
        gridFoodDescription: {
            color: '#9CA3AF',
            fontSize: scale(11),
            lineHeight: scale(14),
            marginBottom: scale(8),
        },
        gridTagsContainer: {
            flexDirection: 'row' as const,
            gap: scale(4),
            marginBottom: scale(8),
        },
        gridProvinceTag: {
            backgroundColor: 'rgba(236, 127, 19, 0.1)',
            paddingHorizontal: scale(6),
            paddingVertical: scale(2),
            borderRadius: scale(4),
        },
        gridProvinceText: {
            color: '#ec7f13',
            fontWeight: '600' as const,
            fontSize: scale(9),
        },
        gridTimeTag: {
            backgroundColor: 'rgba(107, 114, 128, 0.1)',
            paddingHorizontal: scale(6),
            paddingVertical: scale(2),
            borderRadius: scale(4),
        },
        gridTimeText: {
            color: '#9CA3AF',
            fontWeight: '500' as const,
            fontSize: scale(9),
        },
        gridFoodPriceRow: {
            flexDirection: 'row' as const,
            justifyContent: 'space-between' as const,
            alignItems: 'center' as const,
        },
        gridFoodPrice: {
            color: '#ec7f13',
            fontWeight: '700' as const,
            fontSize: scale(14),
        },
        gridAddButton: {
            width: scale(28),
            height: scale(28),
            borderRadius: scale(14),
            backgroundColor: '#ec7f13',
            justifyContent: 'center' as const,
            alignItems: 'center' as const,
            shadowColor: '#ec7f13',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.3,
            shadowRadius: 4,
            elevation: 4,
        },

        // Styles for horizontal food cards (Featured Items)
        foodCard: {
            backgroundColor: '#2f251e',
            borderRadius: scale(16),
            overflow: 'hidden' as const,
            borderWidth: 1,
            borderColor: 'rgba(255, 255, 255, 0.1)',
            width: isPhone ? windowWidth * 0.65 : windowWidth * 0.5,
            marginHorizontal: scale(4),
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
            elevation: 3,
        },
        foodImageContainer: {
            height: verticalScale(150),
            position: 'relative' as const,
        },
        foodImage: {
            width: '100%',
            height: '100%',
        },
        favoriteButton: {
            position: 'absolute' as const,
            top: scale(8),
            right: scale(8),
            width: scale(32),
            height: scale(32),
            borderRadius: scale(16),
            backgroundColor: 'rgba(0, 0, 0, 0.3)',
            justifyContent: 'center' as const,
            alignItems: 'center' as const,
            borderWidth: 1,
            borderColor: 'rgba(255, 255, 255, 0.2)',
        },
        ratingBadge: {
            position: 'absolute' as const,
            bottom: scale(8),
            left: scale(8),
            flexDirection: 'row' as const,
            alignItems: 'center' as const,
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            paddingHorizontal: scale(8),
            paddingVertical: scale(4),
            borderRadius: scale(8),
            gap: scale(2),
        },
        ratingText: {
            fontWeight: '700' as const,
            color: '#1F2937',
            fontSize: scale(12),
        },
        ratingCount: {
            color: '#6B7280',
            fontSize: scale(10),
            marginLeft: scale(2),
        },
        featuredBadge: {
            position: 'absolute' as const,
            top: scale(8),
            left: scale(8),
            flexDirection: 'row' as const,
            alignItems: 'center' as const,
            backgroundColor: 'rgba(255, 215, 0, 0.2)',
            paddingHorizontal: scale(8),
            paddingVertical: scale(4),
            borderRadius: scale(8),
            gap: scale(2),
            borderWidth: 1,
            borderColor: 'rgba(255, 215, 0, 0.3)',
        },
        popularBadge: {
            position: 'absolute' as const,
            top: scale(8),
            left: scale(48),
            flexDirection: 'row' as const,
            alignItems: 'center' as const,
            backgroundColor: 'rgba(255, 107, 107, 0.2)',
            paddingHorizontal: scale(8),
            paddingVertical: scale(4),
            borderRadius: scale(8),
            gap: scale(2),
            borderWidth: 1,
            borderColor: 'rgba(255, 107, 107, 0.3)',
        },
        popularText: {
            color: '#FF6B6B',
            fontWeight: '600' as const,
            fontSize: scale(10),
        },
        featuredText: {
            color: '#FFD700',
            fontWeight: '600' as const,
            fontSize: scale(10),
        },
        foodInfo: {
            padding: scale(12),
            flex: 1,
        },
        foodHeader: {
            flexDirection: 'row' as const,
            justifyContent: 'space-between' as const,
            alignItems: 'flex-start' as const,
            marginBottom: scale(8),
        },
        foodName: {
            color: 'white',
            fontWeight: '700' as const,
            marginBottom: scale(4),
            fontSize: scale(14),
            flex: 1,
        },
        categoryChip: {
            backgroundColor: 'rgba(236, 127, 19, 0.1)',
            paddingHorizontal: scale(6),
            paddingVertical: scale(2),
            borderRadius: scale(4),
            marginLeft: scale(8),
        },
        categoryChipText: {
            color: '#ec7f13',
            fontWeight: '600' as const,
            fontSize: scale(10),
        },
        foodDescription: {
            color: '#9CA3AF',
            marginBottom: scale(8),
            fontSize: scale(12),
            lineHeight: scale(16),
        },
        tagsContainer: {
            flexDirection: 'row' as const,
            flexWrap: 'wrap' as const,
            gap: scale(6),
            marginBottom: scale(12),
        },
        provinceTag: {
            backgroundColor: 'rgba(236, 127, 19, 0.1)',
            paddingHorizontal: scale(8),
            paddingVertical: scale(4),
            borderRadius: scale(4),
            flexDirection: 'row' as const,
            alignItems: 'center' as const,
            gap: scale(4),
        },
        provinceText: {
            color: '#ec7f13',
            fontWeight: '600' as const,
            fontSize: scale(10),
        },
        timeTag: {
            backgroundColor: 'rgba(107, 114, 128, 0.1)',
            paddingHorizontal: scale(8),
            paddingVertical: scale(4),
            borderRadius: scale(4),
            flexDirection: 'row' as const,
            alignItems: 'center' as const,
            gap: scale(4),
        },
        timeText: {
            color: '#9CA3AF',
            fontWeight: '500' as const,
            fontSize: scale(10),
        },
        dietaryTag: {
            backgroundColor: 'rgba(107, 114, 128, 0.1)',
            paddingHorizontal: scale(6),
            paddingVertical: scale(4),
            borderRadius: scale(4),
        },
        dietaryTagText: {
            color: '#9CA3AF',
            fontWeight: '500' as const,
            fontSize: scale(10),
        },
        foodPriceRow: {
            flexDirection: 'row' as const,
            justifyContent: 'space-between' as const,
            alignItems: 'flex-end' as const,
            marginTop: 'auto' as const,
        },
        foodPrice: {
            color: '#ec7f13',
            fontWeight: '700' as const,
            fontSize: scale(16),
        },
        caloriesText: {
            color: '#9CA3AF',
            fontSize: scale(10),
            marginTop: scale(2),
        },
        addButton: {
            width: scale(32),
            height: scale(32),
            borderRadius: scale(16),
            backgroundColor: '#ec7f13',
            justifyContent: 'center' as const,
            alignItems: 'center' as const,
            shadowColor: '#ec7f13',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.3,
            shadowRadius: 4,
            elevation: 4,
        },
        recentOrderSection: {
            marginBottom: scale(24),
        },
        recentOrderCard: {
            flexDirection: 'row' as const,
            alignItems: 'center' as const,
            backgroundColor: '#2f251e',
            borderRadius: scale(16),
            padding: scale(16),
            marginHorizontal: scale(isPhone ? 16 : 24),
            borderWidth: 1,
            borderColor: 'rgba(255, 255, 255, 0.1)',
            minWidth: windowWidth * 0.8,
            marginRight: scale(16),
            gap: scale(12),
        },
        recentOrderImage: {
            width: scale(64),
            height: scale(64),
            borderRadius: scale(12),
        },
        recentOrderInfo: {
            flex: 1,
        },
        recentOrderName: {
            color: 'white',
            fontWeight: '700' as const,
            marginBottom: scale(4),
            fontSize: scale(14),
        },
        recentOrderDetailsRow: {
            flexDirection: 'row' as const,
            justifyContent: 'space-between' as const,
            alignItems: 'center' as const,
            marginBottom: scale(4),
        },
        recentOrderDetails: {
            color: '#9CA3AF',
            fontSize: scale(12),
        },
        recentOrderRating: {
            flexDirection: 'row' as const,
            alignItems: 'center' as const,
            gap: scale(2),
        },
        recentOrderRatingText: {
            color: '#F59E0B',
            fontSize: scale(10),
            fontWeight: '600' as const,
        },
        recentOrderPrice: {
            color: '#ec7f13',
            fontWeight: '700' as const,
            fontSize: scale(16),
        },
        reorderButton: {
            flexDirection: 'row' as const,
            alignItems: 'center' as const,
            backgroundColor: 'rgba(236, 127, 19, 0.1)',
            paddingHorizontal: scale(12),
            paddingVertical: scale(8),
            borderRadius: scale(8),
            gap: scale(4),
        },
        reorderButtonText: {
            color: '#ec7f13',
            fontWeight: '700' as const,
            fontSize: scale(12),
        },
        emptyState: {
            alignItems: 'center' as const,
            justifyContent: 'center' as const,
            padding: scale(32),
            backgroundColor: '#2f251e',
            borderRadius: scale(16),
            marginHorizontal: scale(16),
            marginTop: scale(8),
        },
        emptyStateTitle: {
            color: 'white',
            fontWeight: '700' as const,
            marginTop: scale(16),
            marginBottom: scale(8),
            textAlign: 'center' as const,
        },
        emptyStateText: {
            color: '#9CA3AF',
            textAlign: 'center' as const,
            marginBottom: scale(16),
        },
        emptyStateButton: {
            backgroundColor: '#ec7f13',
            paddingHorizontal: scale(24),
            paddingVertical: scale(12),
            borderRadius: scale(8),
        },
        emptyStateButtonText: {
            color: 'white',
            fontWeight: '700' as const,
        },
        bottomSpacer: {
            height: scale(32),
        },
        bottomNav: {
            position: 'absolute' as const,
            bottom: 0,
            left: 0,
            right: 0,
            height: verticalScale(84),
            backgroundColor: 'rgba(34, 25, 16, 0.95)',
            borderTopWidth: 1,
            borderTopColor: 'rgba(255, 255, 255, 0.1)',
            flexDirection: 'row' as const,
            paddingBottom: verticalScale(20),
            backdropFilter: 'blur(10px)',
        },
        navButton: {
            flex: 1,
            alignItems: 'center' as const,
            justifyContent: 'center' as const,
        },
        navButtonActive: {
            flex: 1,
            alignItems: 'center' as const,
            justifyContent: 'center' as const,
        },
        navText: {
            color: '#9CA3AF',
            fontWeight: '500' as const,
            marginTop: scale(4),
            fontSize: scale(10),
        },
        navTextActive: {
            color: '#ec7f13',
            fontWeight: '700' as const,
            marginTop: scale(4),
            fontSize: scale(10),
        },

        // Optional: Alternative grid container (if you want to use custom grid instead of FlatList)
        gridContainer: {
            flexDirection: 'row' as const,
            flexWrap: 'wrap' as const,
            paddingHorizontal: scale(isPhone ? 16 : 24),
            justifyContent: 'flex-start',
        },
        gridItem: {
            width: isTablet ? (isLandscape ? '23%' : '30%') : '48%',
            marginBottom: scale(12),
        },
    });
}