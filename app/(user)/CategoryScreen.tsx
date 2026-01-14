import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    SafeAreaView,
    Image,
    Dimensions,
    StatusBar,
    Animated,
    ActivityIndicator,
    RefreshControl,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Enhanced mock data with more properties
const burgerItems = [
    {
        id: '1',
        name: 'MegLab Special',
        description: 'Double patty, aged cheddar cheese, caramelized onions, house secret sauce.',
        price: 12.50,
        rating: 4.8,
        time: '20 min',
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAJPbt-H4w-lYav_folpAu-4luYXGAlRzSnvf_d0xFyaYBNBvvTMsJtTo-ketOyJg55OJ-NaLWXfsbNHrf7qFPX3EaPc8rjUQ9UGWDhpTxA0g4zeP3phdarkGaHs_3HGtOT5mnYZ4ZRVsnN2Eb7fKwSrsY3zQpL2N8MyPw4CuzA74uuj2OL_qJkXfGsrOr-OHjV0XJnF-u_WxRP4P9sh6L4t1aR_CwK8cxVmLHCIE0wOmwMklvuDhwIbjmlCBYEhDxKw1lXsvpDEJhv',
        tags: ['bestseller'],
        category: 'beef',
        isSpicy: false,
        quantity: 0,
        calories: 850,
    },
    {
        id: '2',
        name: 'Classic Cheese',
        description: 'Single beef patty, fresh lettuce, tomato, pickles, american cheese.',
        price: 10.00,
        rating: 4.5,
        time: '15 min',
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCTnwxoKOjwtZeawHHWKFzEZwmML3Oop8z-VGug3hDNTiexHpFAOjEMrEKUCRcjMrmZUVb3WYHsyxf8f0r2GCUcyrty5EvU_bH3IBExBTlFYjjy0-V_Ey8vBqZIZV0fZoRcs6iJTtHGvFigcYp7Cj-592sXaMm7pnM28bWXuuvA8ixc9qqJPxxEcBEByeD26R8G4_4FWqaEJeWf6WzAKBd9cTUucPzndVyF5fDJqFXcLA4GYdE1t5eToELWHxQVT31nlOPX3aVKHdGs',
        tags: [],
        category: 'beef',
        isSpicy: false,
        quantity: 0,
        calories: 720,
    },
    {
        id: '3',
        name: 'Spicy Inferno',
        description: 'Jalapeños, pepper jack cheese, spicy chipotle mayo, brioche bun.',
        price: 13.50,
        rating: 4.7,
        time: '18 min',
        isSpicy: true,
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDlWlID9xpgoz_nNknqAAVZbhWuJmYB3Cb8h4W_6mdcd2g0HJHOqGB3WiWYjVxfrXaRWAjUA3QuQQx9KQ9jxp3JLaz-_pJUHnZjI2cA1XJy0wvVuxKKkZT7PhjiDBMTWyhLd6gTFsBPpgmEjYChu1Pj9DBAhUuRKgJjs0lXQI7uGOKj58ect3z7rl1Mvzidm2QKmIJvqB17O1_gStOy0ufxNFqSaloEhdnA6LHmFL8DNkbCQnCVNNkk2-gzJOSyZgro6Dsvj35TjjjI',
        tags: ['hot'],
        category: 'beef',
        quantity: 1,
        calories: 890,
    },
    {
        id: '4',
        name: 'Crispy Chicken',
        description: 'Buttermilk fried chicken breast, coleslaw, pickles, mayo.',
        price: 11.00,
        rating: 4.7,
        time: '18 min',
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDL9ihvAH9HxtW3dWanbkUwljDn1WMpv9FR9aMqnEN6vsWCdfSWsE7U7eizQ1n8CS-UNEK5JxjgMGB9gm3zAco-3FRCu6bTJA5JwC-l-vCpMygLshfJnNGUrpNZ98hwXL2Oj8jeDCZ2Q1AD49JNityTTerNhmanyrZNL6LPYnGsvZWqVA7RHS_7K6bAWnDpK_KxMK4k1CFVr_3L9hJY9tqNYVAA9RFmF6bn4qIeAGSH3bBcrsvyvRr4K2gl1moS_DixocIAyCcPbES_',
        tags: [],
        category: 'chicken',
        isSpicy: false,
        quantity: 0,
        calories: 680,
    },
    {
        id: '5',
        name: 'BBQ Bacon Deluxe',
        description: 'Double beef patty, crispy bacon, BBQ sauce, onion rings.',
        price: 14.50,
        rating: 4.9,
        time: '22 min',
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDJ9Z4Q3Yj9Q0kFvR9K8f5q1W3sQY2G8L7vP5q9Z0K1X7Y2W8L9M0N3B4V6C5X8A1S2D3F4G5H6J7K8L9M0N1B2V3C4X5Z6A7S8D9F0G1H2J3K4L5M6',
        tags: ['bestseller', 'new'],
        category: 'beef',
        isSpicy: false,
        quantity: 0,
        calories: 950,
    },
];

// Enhanced filter chips
const filterChips = [
    { id: 'all', label: 'All', active: true },
    { id: 'spicy', label: 'Spicy', active: false },
    { id: 'chicken', label: 'Chicken', active: false },
    { id: 'beef', label: 'Beef', active: false },
    { id: 'bestseller', label: 'Bestseller', active: false },
    { id: 'new', label: 'New', active: false },
];

interface BurgerItem {
    id: string;
    name: string;
    description: string;
    price: number;
    rating: number;
    time: string;
    image: string;
    tags: string[];
    category?: string;
    isSpicy?: boolean;
    quantity: number;
    calories?: number;
}

export default function CategoryScreen() {
    const router = useRouter();
    const [items, setItems] = useState<BurgerItem[]>(burgerItems);
    const [filters, setFilters] = useState(filterChips);
    const [cartTotal, setCartTotal] = useState(13.50); // Initial from Spicy Inferno quantity: 1
    const [cartCount, setCartCount] = useState(1);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [selectedItem, setSelectedItem] = useState<string | null>(null);
    const scrollY = useRef(new Animated.Value(0)).current;
    const fadeAnim = useRef(new Animated.Value(0)).current;

    // Load data on mount
    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1000));
            setLoading(false);
            fadeAnim.setValue(0);
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 500,
                useNativeDriver: true,
            }).start();
        } catch (error) {
            console.error('Error loading data:', error);
            setLoading(false);
        }
    };

    const onRefresh = async () => {
        setRefreshing(true);
        await loadData();
        setRefreshing(false);
    };

    const handleBack = () => {
        router.back();
    };

    const handleFilter = () => {
        console.log('Filter button pressed');
        // Navigate to filter modal
        // router.push('/(shared)/FilterModal');
    };

    const handleFilterChipPress = (chipId: string) => {
        const updatedFilters = filters.map(filter => ({
            ...filter,
            active: filter.id === chipId,
        }));
        setFilters(updatedFilters);

        // Filter items based on selected chip
        if (chipId === 'all') {
            setItems(burgerItems);
        } else {
            const filteredItems = burgerItems.filter(item => {
                if (chipId === 'spicy') return item.isSpicy;
                if (chipId === 'chicken') return item.category === 'chicken';
                if (chipId === 'beef') return item.category === 'beef';
                if (chipId === 'bestseller') return item.tags.includes('bestseller');
                if (chipId === 'new') return item.tags.includes('new');
                return true;
            });
            setItems(filteredItems);
        }
    };

    const handleAddToCart = (itemId: string) => {
        const item = items.find(item => item.id === itemId);
        if (!item) return;

        setItems(prevItems =>
            prevItems.map(item => {
                if (item.id === itemId) {
                    const newQuantity = item.quantity + 1;
                    if (item.quantity === 0) {
                        setCartCount(prev => prev + 1);
                    }
                    setCartTotal(prev => prev + item.price);
                    return { ...item, quantity: newQuantity };
                }
                return item;
            })
        );

        // Animation feedback
        setSelectedItem(itemId);
        setTimeout(() => setSelectedItem(null), 300);
    };

    const handleIncreaseQuantity = (itemId: string) => {
        const item = items.find(item => item.id === itemId);
        if (!item) return;

        setItems(prevItems =>
            prevItems.map(item => {
                if (item.id === itemId) {
                    const newQuantity = item.quantity + 1;
                    setCartCount(prev => prev + 1);
                    setCartTotal(prev => prev + item.price);
                    return { ...item, quantity: newQuantity };
                }
                return item;
            })
        );

        setSelectedItem(itemId);
        setTimeout(() => setSelectedItem(null), 300);
    };

    const handleDecreaseQuantity = (itemId: string) => {
        const item = items.find(item => item.id === itemId);
        if (!item) return;

        setItems(prevItems =>
            prevItems.map(item => {
                if (item.id === itemId && item.quantity > 0) {
                    const newQuantity = item.quantity - 1;
                    setCartCount(prev => prev - 1);
                    setCartTotal(prev => prev - item.price);
                    return { ...item, quantity: newQuantity };
                }
                return item;
            })
        );

        setSelectedItem(itemId);
        setTimeout(() => setSelectedItem(null), 300);
    };

    const handleViewCart = () => {
        router.push('/(user)/CartScreen');
    };

    const handleItemPress = (item: BurgerItem) => {
        console.log('Item pressed:', item.name);
        // Navigate to food detail screen
        // router.push(`/(user)/FoodDetailScreen?id=${item.id}`);
    };

    const getItemTotal = (item: BurgerItem) => {
        return (item.price * item.quantity).toFixed(2);
    };

    // Loading state
    if (loading) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#ec7f13" />
                    <Text style={styles.loadingText}>Loading Burgers...</Text>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#221910" />

            {/* Top App Bar */}
            <Animated.View style={[styles.topAppBar, {
                backgroundColor: scrollY.interpolate({
                    inputRange: [0, 50],
                    outputRange: ['rgba(34, 25, 16, 0.95)', 'rgba(34, 25, 16, 0.98)'],
                    extrapolate: 'clamp',
                }),
            }]}>
                <View style={styles.appBarContent}>
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={handleBack}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                        <MaterialIcons name="arrow-back" size={24} color="white" />
                    </TouchableOpacity>

                    <Text style={styles.appBarTitle}>Burgers</Text>

                    <TouchableOpacity
                        style={styles.filterButton}
                        onPress={handleFilter}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                        <MaterialIcons name="filter-list" size={24} color="white" />
                    </TouchableOpacity>
                </View>
            </Animated.View>

            {/* Filter Chips */}
            <Animated.View style={[styles.filterChipsContainer, {
                backgroundColor: scrollY.interpolate({
                    inputRange: [0, 50],
                    outputRange: ['rgba(34, 25, 16, 0.95)', 'rgba(34, 25, 16, 0.98)'],
                    extrapolate: 'clamp',
                }),
            }]}>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.filterChipsList}
                >
                    {filters.map(chip => (
                        <TouchableOpacity
                            key={chip.id}
                            style={[
                                styles.filterChip,
                                chip.active && styles.activeFilterChip,
                            ]}
                            onPress={() => handleFilterChipPress(chip.id)}
                            activeOpacity={0.8}
                        >
                            <Text style={[
                                styles.filterChipText,
                                chip.active && styles.activeFilterChipText,
                            ]}>
                                {chip.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </Animated.View>

            {/* Scrollable List */}
            <Animated.ScrollView
                style={styles.scrollView}
                showsVerticalScrollIndicator={false}
                onScroll={Animated.event(
                    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
                    { useNativeDriver: false }
                )}
                scrollEventThrottle={16}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor="#ec7f13"
                        colors={['#ec7f13']}
                    />
                }
            >
                <Animated.View style={[styles.itemsContainer, { opacity: fadeAnim }]}>
                    {items.length === 0 ? (
                        <View style={styles.emptyState}>
                            <MaterialIcons name="fastfood" size={64} color="#4b5563" />
                            <Text style={styles.emptyStateTitle}>No items found</Text>
                            <Text style={styles.emptyStateText}>
                                Try selecting a different filter
                            </Text>
                        </View>
                    ) : (
                        items.map(item => (
                            <Animated.View
                                key={item.id}
                                style={[
                                    styles.itemCard,
                                    selectedItem === item.id && styles.itemCardSelected,
                                ]}
                            >
                                <TouchableOpacity
                                    style={styles.itemContent}
                                    onPress={() => handleItemPress(item)}
                                    activeOpacity={0.9}
                                >
                                    {/* Image */}
                                    <View style={styles.imageContainer}>
                                        <Image
                                            source={{ uri: item.image }}
                                            style={styles.itemImage}
                                            resizeMode="cover"
                                        />
                                        {/* Badges */}
                                        {item.tags.includes('bestseller') && (
                                            <View style={[styles.badge, styles.bestsellerBadge]}>
                                                <Text style={styles.badgeText}>Bestseller</Text>
                                            </View>
                                        )}
                                        {item.tags.includes('hot') && (
                                            <View style={[styles.badge, styles.hotBadge]}>
                                                <Text style={styles.badgeText}>Hot</Text>
                                            </View>
                                        )}
                                        {item.tags.includes('new') && (
                                            <View style={[styles.badge, styles.newBadge]}>
                                                <Text style={styles.badgeText}>New</Text>
                                            </View>
                                        )}
                                        {item.quantity > 0 && (
                                            <View style={[styles.badge, styles.quantityBadge]}>
                                                <Text style={styles.badgeText}>{item.quantity}</Text>
                                            </View>
                                        )}
                                    </View>

                                    {/* Content */}
                                    <View style={styles.itemDetails}>
                                        <View style={styles.itemHeader}>
                                            <View style={styles.nameContainer}>
                                                <Text style={styles.itemName} numberOfLines={1}>
                                                    {item.name}
                                                </Text>
                                                {item.isSpicy && (
                                                    <MaterialIcons name="local-fire-department" size={16} color="#ef4444" />
                                                )}
                                            </View>
                                            <View style={styles.priceContainer}>
                                                <Text style={styles.itemPrice}>
                                                    ${item.price.toFixed(2)}
                                                </Text>
                                                {item.quantity > 0 && (
                                                    <Text style={styles.itemTotal}>
                                                        ${getItemTotal(item)}
                                                    </Text>
                                                )}
                                            </View>
                                        </View>

                                        <Text style={styles.itemDescription} numberOfLines={2}>
                                            {item.description}
                                        </Text>

                                        {item.calories && (
                                            <Text style={styles.caloriesText}>
                                                {item.calories} cal
                                            </Text>
                                        )}

                                        <View style={styles.itemFooter}>
                                            <View style={styles.itemInfo}>
                                                <View style={styles.ratingContainer}>
                                                    <MaterialIcons name="star" size={14} color="#fbbf24" />
                                                    <Text style={styles.ratingText}>{item.rating}</Text>
                                                </View>
                                                <Text style={styles.infoSeparator}>•</Text>
                                                <Text style={styles.timeText}>{item.time}</Text>
                                                {item.isSpicy && (
                                                    <>
                                                        <Text style={styles.infoSeparator}>•</Text>
                                                        <View style={styles.spicyContainer}>
                                                            <MaterialIcons name="local-fire-department" size={14} color="#ef4444" />
                                                            <Text style={styles.spicyText}>Spicy</Text>
                                                        </View>
                                                    </>
                                                )}
                                            </View>

                                            {item.quantity === 0 ? (
                                                <TouchableOpacity
                                                    style={styles.addButton}
                                                    onPress={() => handleAddToCart(item.id)}
                                                    activeOpacity={0.8}
                                                >
                                                    <MaterialIcons name="add" size={18} color="white" />
                                                    <Text style={styles.addButtonText}>Add</Text>
                                                </TouchableOpacity>
                                            ) : (
                                                <View style={styles.quantitySelector}>
                                                    <TouchableOpacity
                                                        style={styles.quantityButton}
                                                        onPress={() => handleDecreaseQuantity(item.id)}
                                                        disabled={item.quantity === 0}
                                                    >
                                                        <MaterialIcons
                                                            name="remove"
                                                            size={18}
                                                            color={item.quantity === 0 ? "#6b7280" : "white"}
                                                        />
                                                    </TouchableOpacity>
                                                    <Text style={styles.quantityText}>{item.quantity}</Text>
                                                    <TouchableOpacity
                                                        style={styles.quantityButton}
                                                        onPress={() => handleIncreaseQuantity(item.id)}
                                                    >
                                                        <MaterialIcons name="add" size={18} color="white" />
                                                    </TouchableOpacity>
                                                </View>
                                            )}
                                        </View>
                                    </View>
                                </TouchableOpacity>
                            </Animated.View>
                        ))
                    )}
                </Animated.View>

                {/* Bottom spacer for cart button */}
                <View style={styles.bottomSpacer} />
            </Animated.ScrollView>

            {/* Sticky Floating Cart Button */}
            {cartCount > 0 && (
                <LinearGradient
                    colors={['transparent', 'rgba(34, 25, 16, 0.8)', '#221910']}
                    style={styles.cartButtonContainer}
                >
                    <TouchableOpacity
                        style={styles.cartButton}
                        onPress={handleViewCart}
                        activeOpacity={0.9}
                    >
                        <View style={styles.cartButtonLeft}>
                            <View style={styles.cartCountBadge}>
                                <Text style={styles.cartCountText}>{cartCount}</Text>
                            </View>
                            <View style={styles.cartTotalContainer}>
                                <Text style={styles.cartTotalLabel}>Total</Text>
                                <Text style={styles.cartTotalAmount}>${cartTotal.toFixed(2)}</Text>
                            </View>
                        </View>

                        <View style={styles.cartButtonRight}>
                            <Text style={styles.viewCartText}>View Cart</Text>
                            <MaterialIcons name="arrow-forward" size={20} color="white" />
                        </View>
                    </TouchableOpacity>
                </LinearGradient>
            )}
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
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        color: '#ec7f13',
        marginTop: 16,
        fontSize: 16,
        fontWeight: '600',
    },
    topAppBar: {
        paddingTop: 8,
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255, 255, 255, 0.05)',
    },
    appBarContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
    },
    appBarTitle: {
        color: 'white',
        fontSize: 18,
        fontWeight: '700',
        letterSpacing: -0.3,
        flex: 1,
        textAlign: 'center',
    },
    filterButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
    },
    filterChipsContainer: {
        paddingTop: 8,
        paddingBottom: 16,
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255, 255, 255, 0.05)',
    },
    filterChipsList: {
        gap: 12,
    },
    filterChip: {
        height: 36,
        paddingHorizontal: 20,
        borderRadius: 18,
        backgroundColor: '#393028',
        justifyContent: 'center',
        alignItems: 'center',
    },
    activeFilterChip: {
        backgroundColor: '#ec7f13',
        shadowColor: '#ec7f13',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
        elevation: 8,
    },
    filterChipText: {
        color: 'white',
        fontSize: 14,
        fontWeight: '500',
    },
    activeFilterChipText: {
        fontWeight: '600',
    },
    scrollView: {
        flex: 1,
    },
    itemsContainer: {
        padding: 16,
        gap: 16,
    },
    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 80,
    },
    emptyStateTitle: {
        color: 'white',
        fontSize: 20,
        fontWeight: '700',
        marginTop: 24,
        marginBottom: 8,
    },
    emptyStateText: {
        color: '#9ca3af',
        fontSize: 16,
        textAlign: 'center',
    },
    itemCard: {
        backgroundColor: '#2a2016',
        borderRadius: 16,
        padding: 12,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.05)',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    itemCardSelected: {
        borderColor: '#ec7f13',
        backgroundColor: '#33281e',
    },
    itemContent: {
        flexDirection: 'row',
        gap: 16,
    },
    imageContainer: {
        width: 96,
        height: 96,
        borderRadius: 12,
        overflow: 'hidden',
        position: 'relative',
    },
    itemImage: {
        width: '100%',
        height: '100%',
    },
    badge: {
        position: 'absolute',
        top: 8,
        left: 8,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
    },
    bestsellerBadge: {
        backgroundColor: '#ec7f13',
    },
    hotBadge: {
        backgroundColor: '#ef4444',
    },
    newBadge: {
        backgroundColor: '#3b82f6',
    },
    quantityBadge: {
        backgroundColor: 'rgba(236, 127, 19, 0.9)',
        right: 8,
        left: 'auto',
    },
    badgeText: {
        color: 'white',
        fontSize: 10,
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    itemDetails: {
        flex: 1,
        justifyContent: 'space-between',
    },
    itemHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 8,
    },
    nameContainer: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    itemName: {
        color: 'white',
        fontSize: 18,
        fontWeight: '700',
        flex: 1,
    },
    priceContainer: {
        alignItems: 'flex-end',
        marginLeft: 12,
    },
    itemPrice: {
        color: '#ec7f13',
        fontSize: 16,
        fontWeight: '700',
    },
    itemTotal: {
        color: '#fbbf24',
        fontSize: 12,
        fontWeight: '600',
        marginTop: 2,
    },
    itemDescription: {
        color: '#b9ab9d',
        fontSize: 14,
        lineHeight: 20,
        marginBottom: 8,
    },
    caloriesText: {
        color: '#9ca3af',
        fontSize: 12,
        fontWeight: '500',
        marginBottom: 8,
    },
    itemFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    itemInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        flex: 1,
    },
    ratingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    ratingText: {
        color: '#9ca3af',
        fontSize: 12,
        fontWeight: '500',
    },
    infoSeparator: {
        color: '#6b7280',
        fontSize: 12,
    },
    timeText: {
        color: '#9ca3af',
        fontSize: 12,
        fontWeight: '500',
    },
    spicyContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    spicyText: {
        color: '#9ca3af',
        fontSize: 12,
        fontWeight: '500',
    },
    addButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: '#ec7f13',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 8,
        shadowColor: '#ec7f13',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
    },
    addButtonText: {
        color: 'white',
        fontSize: 14,
        fontWeight: '600',
    },
    quantitySelector: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#393028',
        borderRadius: 8,
        paddingHorizontal: 4,
        paddingVertical: 4,
    },
    quantityButton: {
        width: 32,
        height: 32,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 6,
    },
    quantityText: {
        color: 'white',
        fontSize: 14,
        fontWeight: '700',
        width: 24,
        textAlign: 'center',
    },
    bottomSpacer: {
        height: 120,
    },
    cartButtonContainer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        paddingHorizontal: 16,
        paddingBottom: 32,
        paddingTop: 20,
    },
    cartButton: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#ec7f13',
        borderRadius: 16,
        paddingHorizontal: 20,
        paddingVertical: 16,
        shadowColor: '#ec7f13',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 16,
        elevation: 12,
    },
    cartButtonLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    cartCountBadge: {
        width: 32,
        height: 32,
        borderRadius: 8,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    cartCountText: {
        color: 'white',
        fontSize: 14,
        fontWeight: '700',
    },
    cartTotalContainer: {
        alignItems: 'flex-start',
    },
    cartTotalLabel: {
        color: 'rgba(255, 255, 255, 0.8)',
        fontSize: 12,
        fontWeight: '500',
    },
    cartTotalAmount: {
        color: 'white',
        fontSize: 14,
        fontWeight: '700',
    },
    cartButtonRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    viewCartText: {
        color: 'white',
        fontSize: 14,
        fontWeight: '700',
    },
});