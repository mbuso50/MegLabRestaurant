// app/(user)/CartScreen.tsx - FIXED VERSION
import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    SafeAreaView,
    Image,
    StatusBar,
    Dimensions,
    ActivityIndicator,
    Alert,
    Animated,
    RefreshControl,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';
import { useCart } from '../../src/context/CartContext';
import { fetchMenuItemById } from '../../src/services/menuService';
import { CartItem } from '../../src/types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Enhanced upsell items - South African inspired and shuffled
const upsellItems = [
    {
        id: 'u1',
        name: 'Chicken Feet (Walkie Talkies)',
        price: 4.50,
        image: 'https://www.sidechef.com/recipe/1e49f7e9-af79-41d4-b5c2-0b6e5d8c0b99.jpg?d=1408x1120',
        category: 'Appetizer',
        description: 'Spicy traditional snack',
    },
    {
        id: 'u2',
        name: 'Atchaar',
        price: 3.50,
        image: 'https://www.sidechef.com/recipe/87e5b8c5-3e3c-4b3f-9a2c-8d5b6e7f8a9b.jpg?d=1408x1120',
        category: 'Condiment',
        description: 'Spicy mango pickle',
    },
    {
        id: 'u3',
        name: 'Fat Cakes (Vetkoek)',
        price: 3.50,
        image: 'https://www.sidechef.com/recipe/2a7c9d1e-4f5b-4e3a-8c2d-9e8f7a6b5c4d.jpg?d=1408x1120',
        category: 'Bread',
        description: 'Fried dough bread',
    },
    {
        id: 'u4',
        name: 'Coke Float',
        price: 4.00,
        image: 'https://www.sidechef.com/recipe/3b8c9e2f-5c6d-4e7a-9d3e-8f9a7b6c5d4e.jpg?d=1408x1120',
        category: 'Beverage',
        description: 'Coca-Cola with ice cream',
    },
];

// Function to shuffle the upsell items array
const shuffleArray = (array: any[]) => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
};

// Use shuffled upsell items
const shuffledUpsellItems = shuffleArray(upsellItems);

export default function CartScreen() {
    const router = useRouter();
    const { items: cartItems, updateItem, removeItem, clearCart, addItem } = useCart();

    const [loading, setLoading] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [addingItem, setAddingItem] = useState<string | null>(null);
    const [itemToRemove, setItemToRemove] = useState<string | null>(null);
    const [cartDetails, setCartDetails] = useState<CartItem[]>([]);
    const fadeAnim = useState(new Animated.Value(0))[0];

    // Load cart data on focus
    useFocusEffect(
        useCallback(() => {
            loadCartData();
        }, [cartItems])
    );

    // Load initial data
    useEffect(() => {
        loadCartData();
    }, []);

    const loadCartData = async () => {
        try {
            setLoading(true);

            // Since we're using the CartContext, we already have the items
            // We just need to process them if needed
            if (cartItems && cartItems.length > 0) {
                // If cart items don't have full details, fetch them
                const detailedItems = await Promise.all(
                    cartItems.map(async (item) => {
                        try {
                            // If item already has all details, return as is
                            if (item.image && item.description && item.category) {
                                return item;
                            }

                            // Otherwise fetch from menu items
                            if (item.itemId) {
                                const menuItem = await fetchMenuItemById(item.itemId);
                                if (menuItem) {
                                    return {
                                        ...item,
                                        image: item.image || menuItem.image || 'https://via.placeholder.com/150',
                                        description: item.description || menuItem.description || '',
                                        category: item.category || menuItem.category || 'Uncategorized',
                                    };
                                }
                            }
                            return item;
                        } catch (error) {
                            console.error('Error fetching item details:', error);
                            return item;
                        }
                    })
                );

                setCartDetails(detailedItems);
            } else {
                setCartDetails([]);
            }

            setLoading(false);
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 500,
                useNativeDriver: true,
            }).start();
        } catch (error) {
            console.error('Error loading cart:', error);
            Alert.alert('Error', 'Failed to load cart items');
            setLoading(false);
        }
    };

    const handleRefresh = async () => {
        setRefreshing(true);
        await loadCartData();
        setRefreshing(false);
    };

    // Calculate totals using real cart data
    const calculateTotals = () => {
        if (cartDetails.length === 0) {
            return {
                subtotal: 0,
                taxAndFees: 0,
                deliveryFee: 0,
                serviceFee: 0,
                total: 0,
                itemCount: 0
            };
        }

        const subtotal = cartDetails.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const taxAndFees = subtotal * 0.08; // 8% tax
        const deliveryFee = subtotal > 100 ? 0 : 19.99; // Free delivery over R100
        const serviceFee = subtotal * 0.02; // 2% service fee
        const total = subtotal + taxAndFees + deliveryFee + serviceFee;
        const itemCount = cartDetails.reduce((sum, item) => sum + item.quantity, 0);

        return {
            subtotal,
            taxAndFees,
            deliveryFee,
            serviceFee,
            total,
            itemCount
        };
    };

    const totals = calculateTotals();

    const handleBack = () => {
        router.back();
    };

    const handleClearCart = () => {
        Alert.alert(
            'Clear Cart',
            'Are you sure you want to clear your cart?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Clear',
                    style: 'destructive',
                    onPress: () => {
                        clearCart();
                        setCartDetails([]);
                        Alert.alert('Cart Cleared', 'Your cart has been cleared successfully.');
                    }
                }
            ]
        );
    };

    const handleIncreaseQuantity = (itemId: string) => {
        const item = cartDetails.find(item => item.id === itemId);
        if (item) {
            const updatedItem = {
                ...item,
                quantity: item.quantity + 1
            };
            updateItem(updatedItem);
            setAddingItem(itemId);
            setTimeout(() => setAddingItem(null), 300);
        }
    };

    const handleDecreaseQuantity = (itemId: string) => {
        const item = cartDetails.find(item => item.id === itemId);
        if (item) {
            if (item.quantity > 1) {
                const updatedItem = {
                    ...item,
                    quantity: item.quantity - 1
                };
                updateItem(updatedItem);
            } else {
                handleRemoveItem(itemId);
            }
        }
    };

    const handleRemoveItem = (itemId: string) => {
        const item = cartDetails.find(item => item.id === itemId);
        setItemToRemove(itemId);

        setTimeout(() => {
            removeItem(itemId);
            setItemToRemove(null);

            if (item) {
                Alert.alert(
                    'Item Removed',
                    `${item.name} has been removed from your cart.`,
                    [{ text: 'OK' }]
                );
            }
        }, 300);
    };

    const handleAddUpsellItem = async (upsellItem: any) => {
        setAddingItem(upsellItem.id);

        // Check if item already exists in cart
        const existingItem = cartDetails.find(item => item.name === upsellItem.name);

        if (existingItem) {
            // Increase quantity if exists
            handleIncreaseQuantity(existingItem.id);
        } else {
            // Add new item to cart
            const newItem: CartItem = {
                id: `upsell-${Date.now()}`,
                itemId: upsellItem.id,
                name: upsellItem.name,
                description: upsellItem.description || '',
                price: upsellItem.price,
                quantity: 1,
                image: upsellItem.image,
                category: upsellItem.category || 'Upsell',
                size: 'regular',
                toppings: [],
                specialInstructions: '',
            };
            addItem(newItem);
        }

        setTimeout(() => setAddingItem(null), 500);
    };

    const handleCheckout = () => {
        if (cartDetails.length === 0) {
            Alert.alert('Empty Cart', 'Please add items to your cart before checkout.');
            return;
        }

        console.log('Proceeding to checkout with:', { cartItems: cartDetails, total: totals.total });

        // Navigate to checkout screen with real data
        router.push({
            pathname: '/(user)/CheckoutScreen',
            params: {
                items: JSON.stringify(cartDetails),
                subtotal: totals.subtotal.toFixed(2),
                tax: totals.taxAndFees.toFixed(2),
                deliveryFee: totals.deliveryFee.toFixed(2),
                serviceFee: totals.serviceFee.toFixed(2),
                total: totals.total.toFixed(2),
                itemCount: totals.itemCount.toString(),
            }
        });
    };

    const handleItemPress = (item: CartItem) => {
        // Navigate back to FoodDetailScreen to edit/reorder
        router.push({
            pathname: '/(user)/FoodDetailScreen',
            params: {
                id: item.itemId || item.id,
            }
        });
    };

    const handleContinueShopping = () => {
        router.push('/(user)/HomeScreen');
    };

    const formatPrice = (price: number) => {
        return `R${price.toFixed(2)}`;
    };

    const renderCartItem = (item: CartItem) => (
        <Animated.View
            key={item.id}
            style={[
                styles.cartItem,
                itemToRemove === item.id && styles.removingItem,
            ]}
        >
            <TouchableOpacity
                style={styles.itemTouchable}
                onPress={() => handleItemPress(item)}
                activeOpacity={0.7}
            >
                <Image
                    source={{ uri: item.image || 'https://via.placeholder.com/150' }}
                    style={styles.itemImage}
                    resizeMode="cover"
                />

                <View style={styles.itemDetails}>
                    <View style={styles.itemHeader}>
                        <View style={styles.itemTitleContainer}>
                            <Text style={styles.itemName} numberOfLines={1}>
                                {item.name}
                            </Text>
                            {(item.specialInstructions || item.size !== 'regular' || (item.toppings && item.toppings.length > 0)) && (
                                <MaterialIcons name="edit" size={14} color="#ec7f13" style={styles.editIcon} />
                            )}
                        </View>
                        <Text style={styles.itemPrice}>{formatPrice(item.price)}</Text>
                    </View>

                    {item.description ? (
                        <Text style={styles.itemDescription} numberOfLines={2}>
                            {item.description}
                        </Text>
                    ) : null}

                    {(item.specialInstructions || (item.toppings && item.toppings.length > 0)) && (
                        <View style={styles.customizations}>
                            {item.specialInstructions && (
                                <Text style={styles.customizationText} numberOfLines={1}>
                                    {item.specialInstructions}
                                </Text>
                            )}
                            {item.toppings && item.toppings.length > 0 && (
                                <Text style={styles.customizationText} numberOfLines={1}>
                                    {item.toppings.length} topping{item.toppings.length !== 1 ? 's' : ''}
                                </Text>
                            )}
                        </View>
                    )}

                    <View style={styles.itemMeta}>
                        {item.category && (
                            <View style={styles.categoryTag}>
                                <Text style={styles.categoryText}>{item.category}</Text>
                            </View>
                        )}
                    </View>

                    <View style={styles.quantityControls}>
                        <View style={styles.quantityButtons}>
                            <TouchableOpacity
                                style={styles.quantityButton}
                                onPress={() => handleDecreaseQuantity(item.id)}
                                disabled={item.quantity === 1}
                            >
                                <MaterialIcons
                                    name="remove"
                                    size={18}
                                    color={item.quantity === 1 ? "#4b5563" : "#6b7280"}
                                />
                            </TouchableOpacity>

                            <Text style={styles.quantityText}>{item.quantity}</Text>

                            <TouchableOpacity
                                style={[styles.quantityButton, styles.addButton, addingItem === item.id && styles.addingButton]}
                                onPress={() => handleIncreaseQuantity(item.id)}
                            >
                                <MaterialIcons name="add" size={18} color="white" />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.itemTotalContainer}>
                            <Text style={styles.itemTotalText}>
                                {formatPrice(item.price * item.quantity)}
                            </Text>
                        </View>

                        <TouchableOpacity
                            style={styles.removeButton}
                            onPress={() => handleRemoveItem(item.id)}
                            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                        >
                            <MaterialIcons name="close" size={18} color="#9ca3af" />
                        </TouchableOpacity>
                    </View>
                </View>
            </TouchableOpacity>
        </Animated.View>
    );

    const renderUpsellItem = (item: any) => (
        <View key={item.id} style={styles.upsellItem}>
            <Image
                source={{ uri: item.image }}
                style={styles.upsellImage}
                resizeMode="cover"
            />

            <View style={styles.upsellContent}>
                <View style={styles.upsellHeader}>
                    <Text style={styles.upsellName} numberOfLines={1}>
                        {item.name}
                    </Text>
                    <Text style={styles.upsellDescription} numberOfLines={1}>
                        {item.description}
                    </Text>
                </View>

                <View style={styles.upsellFooter}>
                    <Text style={styles.upsellPrice}>{formatPrice(item.price)}</Text>

                    <TouchableOpacity
                        style={[styles.upsellAddButton, addingItem === item.id && styles.upsellAddingButton]}
                        onPress={() => handleAddUpsellItem(item)}
                        disabled={addingItem === item.id}
                    >
                        {addingItem === item.id ? (
                            <ActivityIndicator size="small" color="#ec7f13" />
                        ) : (
                            <MaterialIcons name="add" size={16} color="#ec7f13" />
                        )}
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );

    // Loading state
    if (loading && !refreshing) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#ec7f13" />
                    <Text style={styles.loadingText}>Loading Your Cart...</Text>
                </View>
            </SafeAreaView>
        );
    }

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

                <View style={styles.headerCenter}>
                    <Text style={styles.headerTitle}>Your Order</Text>
                    {totals.itemCount > 0 && (
                        <Text style={styles.itemCountText}>{totals.itemCount} item{totals.itemCount !== 1 ? 's' : ''}</Text>
                    )}
                </View>

                {cartDetails.length > 0 && (
                    <TouchableOpacity
                        style={styles.clearButton}
                        onPress={handleClearCart}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                        <Text style={styles.clearButtonText}>Clear</Text>
                    </TouchableOpacity>
                )}
            </View>

            {cartDetails.length === 0 ? (
                // Enhanced empty cart state
                <Animated.View style={[styles.emptyCartContainer, { opacity: fadeAnim }]}>
                    <View style={styles.emptyCartIcon}>
                        <MaterialIcons name="shopping-cart" size={80} color="#4b5563" />
                    </View>
                    <Text style={styles.emptyCartTitle}>Your cart is empty</Text>
                    <Text style={styles.emptyCartText}>
                        Add delicious South African dishes from our menu to get started!
                    </Text>
                    <View style={styles.emptyCartButtons}>
                        <TouchableOpacity
                            style={styles.browseButton}
                            onPress={handleContinueShopping}
                        >
                            <MaterialIcons name="restaurant" size={20} color="white" />
                            <Text style={styles.browseButtonText}>Browse Menu</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.viewSpecialButton}
                            onPress={() => router.push('/(user)/HomeScreen')}
                        >
                            <Text style={styles.viewSpecialButtonText}>View Specials</Text>
                        </TouchableOpacity>
                    </View>
                </Animated.View>
            ) : (
                <Animated.ScrollView
                    style={styles.scrollView}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.scrollContent}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={handleRefresh}
                            colors={['#ec7f13']}
                            tintColor="#ec7f13"
                        />
                    }
                >
                    {/* Cart Items List */}
                    <View style={styles.cartItemsContainer}>
                        {cartDetails.map(renderCartItem)}
                    </View>

                    {/* Upsell Section */}
                    <View style={styles.upsellSection}>
                        <View style={styles.upsellHeaderSection}>
                            <Text style={styles.upsellTitle}>Complete your meal</Text>
                            <TouchableOpacity onPress={() => router.push('/(user)/CategoryScreen')}>
                                <Text style={styles.upsellViewAll}>View all</Text>
                            </TouchableOpacity>
                        </View>

                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={styles.upsellList}
                        >
                            {shuffledUpsellItems.slice(0, 5).map(renderUpsellItem)}
                        </ScrollView>
                    </View>

                    {/* Order Summary */}
                    <View style={styles.summaryContainer}>
                        <Text style={styles.summaryTitle}>Order Summary</Text>

                        <View style={styles.summaryRow}>
                            <Text style={styles.summaryLabel}>Subtotal ({totals.itemCount} items)</Text>
                            <Text style={styles.summaryValue}>{formatPrice(totals.subtotal)}</Text>
                        </View>

                        <View style={styles.summaryRow}>
                            <Text style={styles.summaryLabel}>Tax & Fees (8%)</Text>
                            <Text style={styles.summaryValue}>{formatPrice(totals.taxAndFees)}</Text>
                        </View>

                        <View style={styles.summaryRow}>
                            <Text style={styles.summaryLabel}>Delivery Fee</Text>
                            <Text style={styles.summaryValue}>
                                {totals.subtotal > 100 ? 'FREE' : formatPrice(totals.deliveryFee)}
                            </Text>
                        </View>

                        <View style={styles.summaryRow}>
                            <Text style={styles.summaryLabel}>Service Fee (2%)</Text>
                            <Text style={styles.summaryValue}>{formatPrice(totals.serviceFee)}</Text>
                        </View>

                        <View style={styles.divider} />

                        <View style={styles.totalRow}>
                            <Text style={styles.totalLabel}>Total</Text>
                            <Text style={styles.totalValue}>{formatPrice(totals.total)}</Text>
                        </View>

                        {totals.subtotal > 100 && (
                            <View style={styles.freeDeliveryBadge}>
                                <MaterialIcons name="local-shipping" size={14} color="#10B981" />
                                <Text style={styles.freeDeliveryText}>Free Delivery!</Text>
                            </View>
                        )}

                        <View style={styles.deliveryInfo}>
                            <MaterialIcons name="schedule" size={16} color="#ec7f13" />
                            <Text style={styles.deliveryText}>Estimated delivery: 25-35 min</Text>
                        </View>
                    </View>

                    {/* Bottom spacer for checkout button */}
                    <View style={styles.bottomSpacer} />
                </Animated.ScrollView>
            )}

            {/* Sticky Checkout Button (only show if cart has items) */}
            {cartDetails.length > 0 && (
                <View style={styles.checkoutContainer}>
                    <View style={styles.checkoutInfo}>
                        <Text style={styles.checkoutTotalLabel}>Total</Text>
                        <Text style={styles.checkoutTotalAmount}>{formatPrice(totals.total)}</Text>
                    </View>
                    <TouchableOpacity
                        style={styles.checkoutButton}
                        onPress={handleCheckout}
                        activeOpacity={0.9}
                    >
                        <Text style={styles.checkoutButtonText}>Proceed to Checkout</Text>
                        <MaterialIcons name="arrow-forward" size={20} color="white" />
                    </TouchableOpacity>
                </View>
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
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingTop: 8,
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255, 255, 255, 0.05)',
        backgroundColor: 'rgba(34, 25, 16, 0.95)',
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
    },
    headerCenter: {
        flex: 1,
        alignItems: 'center',
    },
    headerTitle: {
        color: 'white',
        fontSize: 18,
        fontWeight: '700',
    },
    itemCountText: {
        color: '#9ca3af',
        fontSize: 12,
        marginTop: 2,
    },
    clearButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
    },
    clearButtonText: {
        color: '#ec7f13',
        fontSize: 14,
        fontWeight: '600',
    },
    emptyCartContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 32,
    },
    emptyCartIcon: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
    },
    emptyCartTitle: {
        color: 'white',
        fontSize: 24,
        fontWeight: '700',
        marginBottom: 8,
    },
    emptyCartText: {
        color: '#9ca3af',
        fontSize: 16,
        textAlign: 'center',
        lineHeight: 24,
        marginBottom: 32,
    },
    emptyCartButtons: {
        flexDirection: 'row',
        gap: 12,
    },
    browseButton: {
        backgroundColor: '#ec7f13',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingHorizontal: 24,
        paddingVertical: 14,
        borderRadius: 12,
    },
    browseButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '700',
    },
    viewSpecialButton: {
        borderWidth: 1,
        borderColor: '#ec7f13',
        paddingHorizontal: 24,
        paddingVertical: 14,
        borderRadius: 12,
    },
    viewSpecialButtonText: {
        color: '#ec7f13',
        fontSize: 16,
        fontWeight: '600',
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: 16,
        paddingTop: 16,
        paddingBottom: 16, // Added bottom padding
    },
    cartItemsContainer: {
        gap: 12,
    },
    cartItem: {
        backgroundColor: '#2a2016',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.05)',
        overflow: 'hidden',
    },
    removingItem: {
        opacity: 0.5,
        transform: [{ scale: 0.95 }],
    },
    itemTouchable: {
        flexDirection: 'row',
        padding: 12,
    },
    itemImage: {
        width: 80,
        height: 80,
        borderRadius: 12,
    },
    itemDetails: {
        flex: 1,
        marginLeft: 12,
    },
    itemHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 6,
    },
    itemTitleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        marginRight: 8,
    },
    itemName: {
        color: 'white',
        fontSize: 16,
        fontWeight: '700',
        flex: 1,
    },
    editIcon: {
        marginLeft: 4,
    },
    itemPrice: {
        color: '#ec7f13',
        fontSize: 16,
        fontWeight: '700',
    },
    itemDescription: {
        color: '#9ca3af',
        fontSize: 12,
        fontWeight: '500',
        marginBottom: 8,
        lineHeight: 16,
    },
    customizations: {
        marginBottom: 8,
        gap: 4,
    },
    customizationText: {
        color: '#6b7280',
        fontSize: 10,
        fontWeight: '500',
        fontStyle: 'italic',
    },
    itemMeta: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 12,
    },
    categoryTag: {
        backgroundColor: 'rgba(236, 127, 19, 0.1)',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
    },
    categoryText: {
        color: '#ec7f13',
        fontSize: 10,
        fontWeight: '600',
    },
    quantityControls: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    quantityButtons: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#393028',
        borderRadius: 8,
        paddingHorizontal: 4,
        paddingVertical: 4,
    },
    quantityButton: {
        width: 28,
        height: 28,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
    },
    addButton: {
        backgroundColor: '#ec7f13',
    },
    addingButton: {
        backgroundColor: '#f97316',
        transform: [{ scale: 1.1 }],
    },
    quantityText: {
        color: 'white',
        fontSize: 14,
        fontWeight: '600',
        width: 20,
        textAlign: 'center',
    },
    itemTotalContainer: {
        flex: 1,
        alignItems: 'flex-end',
        marginRight: 12,
    },
    itemTotalText: {
        color: '#fbbf24',
        fontSize: 14,
        fontWeight: '700',
    },
    removeButton: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    upsellSection: {
        marginTop: 24,
        marginBottom: 16,
    },
    upsellHeaderSection: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    upsellTitle: {
        color: 'white',
        fontSize: 18,
        fontWeight: '700',
    },
    upsellViewAll: {
        color: '#ec7f13',
        fontSize: 14,
        fontWeight: '600',
    },
    upsellList: {
        gap: 12,
        paddingRight: 16,
    },
    upsellItem: {
        width: 160,
        backgroundColor: '#2a2016',
        borderRadius: 16,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.05)',
    },
    upsellImage: {
        width: '100%',
        height: 100,
    },
    upsellContent: {
        padding: 12,
        flex: 1,
    },
    upsellHeader: {
        marginBottom: 8,
    },
    upsellName: {
        color: 'white',
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 4,
    },
    upsellDescription: {
        color: '#9ca3af',
        fontSize: 11,
        fontWeight: '400',
    },
    upsellFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 'auto',
    },
    upsellPrice: {
        color: '#ec7f13',
        fontSize: 14,
        fontWeight: '700',
    },
    upsellAddButton: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: 'rgba(236, 127, 19, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    upsellAddingButton: {
        backgroundColor: 'rgba(236, 127, 19, 0.2)',
    },
    summaryContainer: {
        backgroundColor: '#2a2016',
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.05)',
        marginBottom: 32,
    },
    summaryTitle: {
        color: 'white',
        fontSize: 16,
        fontWeight: '700',
        marginBottom: 16,
    },
    summaryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 6,
    },
    summaryLabel: {
        color: '#9ca3af',
        fontSize: 14,
        fontWeight: '400',
    },
    summaryValue: {
        color: 'white',
        fontSize: 14,
        fontWeight: '500',
    },
    divider: {
        height: 1,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        marginVertical: 12,
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 8,
    },
    totalLabel: {
        color: 'white',
        fontSize: 16,
        fontWeight: '700',
    },
    totalValue: {
        color: '#ec7f13',
        fontSize: 20,
        fontWeight: '700',
    },
    freeDeliveryBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 8,
        alignSelf: 'flex-start',
        marginTop: 12,
    },
    freeDeliveryText: {
        color: '#10B981',
        fontSize: 12,
        fontWeight: '600',
    },
    deliveryInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginTop: 12,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255, 255, 255, 0.05)',
    },
    deliveryText: {
        color: '#9ca3af',
        fontSize: 12,
        fontWeight: '500',
    },
    bottomSpacer: {
        height: 120,
    },
    checkoutContainer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        paddingHorizontal: 16,
        paddingBottom: 24,
        paddingTop: 16,
        backgroundColor: 'rgba(34, 25, 16, 0.95)',
        borderTopWidth: 1,
        borderTopColor: 'rgba(255, 255, 255, 0.05)',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
    },
    checkoutInfo: {
        flex: 1,
    },
    checkoutTotalLabel: {
        color: 'rgba(255, 255, 255, 0.8)',
        fontSize: 12,
        fontWeight: '500',
        marginBottom: 2,
    },
    checkoutTotalAmount: {
        color: 'white',
        fontSize: 18,
        fontWeight: '700',
    },
    checkoutButton: {
        backgroundColor: '#ec7f13',
        borderRadius: 12,
        height: 56,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 24,
        gap: 8,
        flex: 2,
        shadowColor: '#ec7f13',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.25,
        shadowRadius: 16,
        elevation: 8,
    },
    checkoutButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '700',
    },
});