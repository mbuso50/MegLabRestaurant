// app/(user)/CartFlow.tsx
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
    TextInput,
    Dimensions,
    ActivityIndicator,
    Alert,
    Animated,
    RefreshControl,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams, useFocusEffect } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useCart } from '../../src/context/CartContext';
import { fetchMenuItemById } from '../../src/services/menuService';
import { CartItem, MenuItem } from '../../src/types';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// ===== TYPES =====
type CartFlowScreen = 'cart' | 'edit' | 'checkout';

// ===== CONSTANTS =====
const spiceLevels = [
    { id: 'mild', label: 'Mild', icon: 'spa' },
    { id: 'medium', label: 'Medium', icon: 'whatshot' },
    { id: 'reaper', label: 'Reaper', icon: 'local-fire-department' },
];

const addOns = [
    { id: 'bacon', label: 'Crispy Bacon', price: 2.00 },
    { id: 'cheese', label: 'Extra Cheese', price: 1.00 },
    { id: 'avocado', label: 'Avocado Slices', price: 1.50 },
];

// ===== MAIN COMPONENT =====
export default function CartFlow() {
    const router = useRouter();
    const params = useLocalSearchParams();
    const { items: cartItems, updateItem, removeItem, clearCart, addItem } = useCart();

    // Screen state
    const [currentScreen, setCurrentScreen] = useState<CartFlowScreen>('cart');
    const [selectedItem, setSelectedItem] = useState<CartItem | null>(null);
    const [selectedMenuItem, setSelectedMenuItem] = useState<MenuItem | null>(null);

    // Edit screen state
    const [quantity, setQuantity] = useState(1);
    const [selectedSpice, setSelectedSpice] = useState('medium');
    const [extras, setExtras] = useState(addOns.map(extra => ({ ...extra, selected: false })));
    const [specialInstructions, setSpecialInstructions] = useState('');
    const [isFavorite, setIsFavorite] = useState(false);

    // Data states
    const [loading, setLoading] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [addingItem, setAddingItem] = useState<string | null>(null);
    const [itemToRemove, setItemToRemove] = useState<string | null>(null);
    const [cartDetails, setCartDetails] = useState<CartItem[]>([]);

    // Checkout state
    const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>('');
    const [isProcessing, setIsProcessing] = useState(false);

    // ===== EFFECTS =====
    useFocusEffect(
        useCallback(() => {
            loadCartData();
        }, [cartItems])
    );

    useEffect(() => {
        if (params.editItemId) {
            const item = cartDetails.find(item => item.id === params.editItemId as string);
            if (item) {
                handleEditItem(item);
            }
        }
    }, [cartDetails]);

    // ===== DATA FUNCTIONS =====
    const loadCartData = async () => {
        try {
            setLoading(true);
            // Process cart items with details if needed
            const detailedItems = await Promise.all(
                cartItems.map(async (item) => {
                    try {
                        if (item.image && item.description && item.category) {
                            return item;
                        }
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
                        return item;
                    }
                })
            );
            setCartDetails(detailedItems);
        } catch (error) {
            Alert.alert('Error', 'Failed to load cart items');
        } finally {
            setLoading(false);
        }
    };

    const loadMenuItem = async (itemId: string) => {
        try {
            setLoading(true);
            const item = await fetchMenuItemById(itemId);
            if (item) {
                setSelectedMenuItem(item);
                // Set default quantity to 1 or existing quantity
                const existingItem = cartDetails.find(cartItem => cartItem.itemId === itemId);
                setQuantity(existingItem?.quantity || 1);

                // Set existing extras if any
                if (existingItem?.extras) {
                    setExtras(prev => prev.map(extra => ({
                        ...extra,
                        selected: existingItem.extras?.some(e => e.id === extra.id) || false
                    })));
                }

                // Set existing special instructions
                if (existingItem?.specialInstructions) {
                    setSpecialInstructions(existingItem.specialInstructions);
                }
            }
        } catch (error) {
            Alert.alert('Error', 'Failed to load item details');
        } finally {
            setLoading(false);
        }
    };

    // ===== SCREEN NAVIGATION =====
    const handleEditItem = (item: CartItem) => {
        setSelectedItem(item);
        setCurrentScreen('edit');
        loadMenuItem(item.itemId || item.id);
    };

    const handleBackToCart = () => {
        setCurrentScreen('cart');
        setSelectedItem(null);
        setSelectedMenuItem(null);
    };

    const handleProceedToCheckout = () => {
        if (cartDetails.length === 0) {
            Alert.alert('Empty Cart', 'Please add items to your cart before checkout.');
            return;
        }
        setCurrentScreen('checkout');
    };

    const handleBackToHome = () => {
        router.push('/(user)/HomeTabs');
    };

    // ===== CART FUNCTIONS =====
    const handleIncreaseQuantity = (itemId: string) => {
        const item = cartDetails.find(item => item.id === itemId);
        if (item) {
            const updatedItem = { ...item, quantity: item.quantity + 1 };
            updateItem(updatedItem);
            setAddingItem(itemId);
            setTimeout(() => setAddingItem(null), 300);
        }
    };

    const handleDecreaseQuantity = (itemId: string) => {
        const item = cartDetails.find(item => item.id === itemId);
        if (item) {
            if (item.quantity > 1) {
                const updatedItem = { ...item, quantity: item.quantity - 1 };
                updateItem(updatedItem);
            } else {
                handleRemoveItem(itemId);
            }
        }
    };

    const handleRemoveItem = (itemId: string) => {
        setItemToRemove(itemId);
        setTimeout(() => {
            removeItem(itemId);
            setItemToRemove(null);
        }, 300);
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

    // ===== EDIT FUNCTIONS =====
    const handleSpiceSelect = (spiceId: string) => {
        setSelectedSpice(spiceId);
    };

    const handleExtraToggle = (extraId: string) => {
        setExtras(prev =>
            prev.map(extra =>
                extra.id === extraId
                    ? { ...extra, selected: !extra.selected }
                    : extra
            )
        );
    };

    const handleUpdateItem = () => {
        if (!selectedMenuItem) return;

        const basePrice = selectedMenuItem.price;
        const extrasTotal = extras
            .filter(extra => extra.selected)
            .reduce((sum, extra) => sum + extra.price, 0);
        const total = (basePrice + extrasTotal) * quantity;

        const updatedItem: CartItem = {
            id: selectedItem?.id || `item-${Date.now()}`,
            itemId: selectedMenuItem.id,
            name: selectedMenuItem.name,
            description: selectedMenuItem.description || '',
            price: basePrice + extrasTotal,
            quantity,
            image: selectedMenuItem.image || 'https://via.placeholder.com/150',
            category: selectedMenuItem.category || 'Uncategorized',
            size: 'regular',
            extras: extras.filter(e => e.selected),
            specialInstructions,
            spiceLevel: selectedSpice,
        };

        if (selectedItem) {
            updateItem(updatedItem);
        } else {
            addItem(updatedItem);
        }

        Alert.alert('Success', 'Item updated in cart!');
        handleBackToCart();
    };

    // ===== CHECKOUT FUNCTIONS =====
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
        const taxAndFees = subtotal * 0.08;
        const deliveryFee = subtotal > 100 ? 0 : 19.99;
        const serviceFee = subtotal * 0.02;
        const total = subtotal + taxAndFees + deliveryFee + serviceFee;
        const itemCount = cartDetails.reduce((sum, item) => sum + item.quantity, 0);

        return { subtotal, taxAndFees, deliveryFee, serviceFee, total, itemCount };
    };

    const handleSelectPaymentMethod = (method: string) => {
        setSelectedPaymentMethod(method);
    };

    const handlePlaceOrder = async () => {
        if (!selectedPaymentMethod) {
            Alert.alert('Error', 'Please select a payment method');
            return;
        }

        setIsProcessing(true);
        // Simulate payment processing
        setTimeout(() => {
            setIsProcessing(false);
            Alert.alert(
                'Order Placed!',
                `Your order has been placed successfully with ${selectedPaymentMethod}.`,
                [{
                    text: 'OK',
                    onPress: () => {
                        clearCart();
                        setCartDetails([]);
                        setCurrentScreen('cart');
                        router.push('/(orders)/PlacingOrderScreen');
                    }
                }]
            );
        }, 2000);
    };

    // ===== FORMATTERS =====
    const formatPrice = (price: number) => {
        return `R${price.toFixed(2)}`;
    };

    // ===== RENDER FUNCTIONS =====
    const renderScreen = () => {
        switch (currentScreen) {
            case 'cart':
                return renderCartScreen();
            case 'edit':
                return renderEditScreen();
            case 'checkout':
                return renderCheckoutScreen();
        }
    };

    const renderCartScreen = () => {
        if (loading && !refreshing) {
            return (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#ec7f13" />
                    <Text style={styles.loadingText}>Loading Your Cart...</Text>
                </View>
            );
        }

        const totals = calculateTotals();

        if (cartDetails.length === 0) {
            return (
                <View style={styles.emptyCartContainer}>
                    <View style={styles.emptyCartIcon}>
                        <MaterialIcons name="shopping-cart" size={80} color="#4b5563" />
                    </View>
                    <Text style={styles.emptyCartTitle}>Your cart is empty</Text>
                    <Text style={styles.emptyCartText}>
                        Add delicious South African dishes from our menu to get started!
                    </Text>
                    <TouchableOpacity
                        style={styles.browseButton}
                        onPress={handleBackToHome}
                    >
                        <MaterialIcons name="restaurant" size={20} color="white" />
                        <Text style={styles.browseButtonText}>Browse Menu</Text>
                    </TouchableOpacity>
                </View>
            );
        }

        return (
            <ScrollView
                style={styles.scrollView}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={loadCartData}
                        colors={['#ec7f13']}
                    />
                }
            >
                {/* Cart Items */}
                <View style={styles.cartItemsContainer}>
                    {cartDetails.map(item => (
                        <TouchableOpacity
                            key={item.id}
                            style={styles.cartItem}
                            onPress={() => handleEditItem(item)}
                        >
                            <Image source={{ uri: item.image }} style={styles.cartItemImage} />
                            <View style={styles.cartItemDetails}>
                                <Text style={styles.cartItemName}>{item.name}</Text>
                                <Text style={styles.cartItemDescription}>{item.description}</Text>
                                <View style={styles.cartItemActions}>
                                    <View style={styles.quantityControls}>
                                        <TouchableOpacity onPress={() => handleDecreaseQuantity(item.id)}>
                                            <MaterialIcons name="remove" size={20} color="#ec7f13" />
                                        </TouchableOpacity>
                                        <Text style={styles.quantityText}>{item.quantity}</Text>
                                        <TouchableOpacity onPress={() => handleIncreaseQuantity(item.id)}>
                                            <MaterialIcons name="add" size={20} color="#ec7f13" />
                                        </TouchableOpacity>
                                    </View>
                                    <Text style={styles.cartItemPrice}>{formatPrice(item.price * item.quantity)}</Text>
                                </View>
                            </View>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Order Summary */}
                <View style={styles.summaryContainer}>
                    <Text style={styles.summaryTitle}>Order Summary</Text>
                    <View style={styles.summaryRow}>
                        <Text>Subtotal ({totals.itemCount} items)</Text>
                        <Text>{formatPrice(totals.subtotal)}</Text>
                    </View>
                    <View style={styles.summaryRow}>
                        <Text>Tax & Fees (8%)</Text>
                        <Text>{formatPrice(totals.taxAndFees)}</Text>
                    </View>
                    <View style={styles.summaryRow}>
                        <Text>Delivery Fee</Text>
                        <Text>{totals.subtotal > 100 ? 'FREE' : formatPrice(totals.deliveryFee)}</Text>
                    </View>
                    <View style={styles.summaryRow}>
                        <Text>Service Fee (2%)</Text>
                        <Text>{formatPrice(totals.serviceFee)}</Text>
                    </View>
                    <View style={styles.divider} />
                    <View style={styles.totalRow}>
                        <Text style={styles.totalLabel}>Total</Text>
                        <Text style={styles.totalValue}>{formatPrice(totals.total)}</Text>
                    </View>
                </View>
            </ScrollView>
        );
    };

    const renderEditScreen = () => {
        if (loading || !selectedMenuItem) {
            return (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#ec7f13" />
                </View>
            );
        }

        return (
            <ScrollView style={styles.scrollView}>
                {/* Item Image */}
                <Image source={{ uri: selectedMenuItem.image }} style={styles.editItemImage} />

                {/* Item Details */}
                <View style={styles.editDetails}>
                    <Text style={styles.editItemName}>{selectedMenuItem.name}</Text>
                    <Text style={styles.editItemDescription}>{selectedMenuItem.description}</Text>
                    <Text style={styles.editItemPrice}>{formatPrice(selectedMenuItem.price)}</Text>

                    {/* Quantity */}
                    <View style={styles.editSection}>
                        <Text style={styles.sectionTitle}>Quantity</Text>
                        <View style={styles.quantityStepper}>
                            <TouchableOpacity onPress={() => setQuantity(q => Math.max(1, q - 1))}>
                                <MaterialIcons name="remove" size={24} color="#ec7f13" />
                            </TouchableOpacity>
                            <Text style={styles.quantityValue}>{quantity}</Text>
                            <TouchableOpacity onPress={() => setQuantity(q => q + 1)}>
                                <MaterialIcons name="add" size={24} color="#ec7f13" />
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Spice Level */}
                    <View style={styles.editSection}>
                        <Text style={styles.sectionTitle}>Spice Level</Text>
                        <View style={styles.spiceOptions}>
                            {spiceLevels.map(spice => (
                                <TouchableOpacity
                                    key={spice.id}
                                    style={[styles.spiceOption, selectedSpice === spice.id && styles.selectedSpiceOption]}
                                    onPress={() => handleSpiceSelect(spice.id)}
                                >
                                    <Text style={[styles.spiceOptionText, selectedSpice === spice.id && styles.selectedSpiceOptionText]}>
                                        {spice.label}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    {/* Extras */}
                    <View style={styles.editSection}>
                        <Text style={styles.sectionTitle}>Extras</Text>
                        {extras.map(extra => (
                            <TouchableOpacity
                                key={extra.id}
                                style={[styles.extraOption, extra.selected && styles.selectedExtraOption]}
                                onPress={() => handleExtraToggle(extra.id)}
                            >
                                <Text style={[styles.extraText, extra.selected && styles.selectedExtraText]}>
                                    {extra.label} (+{formatPrice(extra.price)})
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    {/* Special Instructions */}
                    <View style={styles.editSection}>
                        <Text style={styles.sectionTitle}>Special Instructions</Text>
                        <TextInput
                            style={styles.instructionsInput}
                            placeholder="Add any special requests..."
                            value={specialInstructions}
                            onChangeText={setSpecialInstructions}
                            multiline
                        />
                    </View>
                </View>
            </ScrollView>
        );
    };

    const renderCheckoutScreen = () => {
        const totals = calculateTotals();

        return (
            <ScrollView style={styles.scrollView}>
                {/* Order Summary */}
                <View style={styles.checkoutSection}>
                    <Text style={styles.sectionTitle}>Order Summary</Text>
                    {cartDetails.map(item => (
                        <View key={item.id} style={styles.checkoutItem}>
                            <Text>{item.name} x {item.quantity}</Text>
                            <Text>{formatPrice(item.price * item.quantity)}</Text>
                        </View>
                    ))}
                    <View style={styles.divider} />
                    <View style={styles.checkoutItem}>
                        <Text style={styles.totalLabel}>Total</Text>
                        <Text style={styles.totalValue}>{formatPrice(totals.total)}</Text>
                    </View>
                </View>

                {/* Payment Methods */}
                <View style={styles.checkoutSection}>
                    <Text style={styles.sectionTitle}>Payment Method</Text>
                    <TouchableOpacity
                        style={[styles.paymentOption, selectedPaymentMethod === 'cash' && styles.selectedPaymentOption]}
                        onPress={() => handleSelectPaymentMethod('cash')}
                    >
                        <MaterialIcons name="attach-money" size={24} color="#ec7f13" />
                        <Text style={styles.paymentOptionText}>Cash on Delivery</Text>
                        {selectedPaymentMethod === 'cash' && (
                            <MaterialIcons name="check" size={24} color="#ec7f13" />
                        )}
                    </TouchableOpacity>
                </View>

                {/* Terms */}
                <View style={styles.termsContainer}>
                    <Text style={styles.termsText}>
                        By placing your order, you agree to our Terms of Service.
                    </Text>
                </View>
            </ScrollView>
        );
    };

    // ===== RENDER =====
    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#221910" />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => {
                    if (currentScreen === 'cart') router.back();
                    else if (currentScreen === 'checkout') setCurrentScreen('cart');
                    else setCurrentScreen('cart');
                }}>
                    <MaterialIcons name="arrow-back" size={24} color="white" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>
                    {currentScreen === 'cart' && 'Your Cart'}
                    {currentScreen === 'edit' && 'Edit Item'}
                    {currentScreen === 'checkout' && 'Checkout'}
                </Text>
                {currentScreen === 'cart' && cartDetails.length > 0 && (
                    <TouchableOpacity onPress={handleClearCart}>
                        <Text style={styles.clearText}>Clear</Text>
                    </TouchableOpacity>
                )}
            </View>

            {/* Screen Content */}
            {renderScreen()}

            {/* Footer Actions */}
            <View style={styles.footer}>
                {currentScreen === 'cart' && cartDetails.length > 0 && (
                    <TouchableOpacity style={styles.checkoutButton} onPress={handleProceedToCheckout}>
                        <Text style={styles.checkoutButtonText}>
                            Proceed to Checkout • {formatPrice(calculateTotals().total)}
                        </Text>
                    </TouchableOpacity>
                )}

                {currentScreen === 'edit' && (
                    <TouchableOpacity style={styles.updateButton} onPress={handleUpdateItem}>
                        <Text style={styles.updateButtonText}>
                            Update • {formatPrice((selectedMenuItem?.price || 0) * quantity)}
                        </Text>
                    </TouchableOpacity>
                )}

                {currentScreen === 'checkout' && (
                    <TouchableOpacity
                        style={[styles.placeOrderButton, isProcessing && styles.disabledButton]}
                        onPress={handlePlaceOrder}
                        disabled={isProcessing}
                    >
                        {isProcessing ? (
                            <ActivityIndicator color="white" />
                        ) : (
                            <Text style={styles.placeOrderButtonText}>Place Order</Text>
                        )}
                    </TouchableOpacity>
                )}
            </View>
        </SafeAreaView>
    );
}

// ===== STYLES =====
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
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255, 255, 255, 0.1)',
    },
    headerTitle: {
        color: 'white',
        fontSize: 18,
        fontWeight: '700',
    },
    clearText: {
        color: '#ec7f13',
        fontSize: 14,
        fontWeight: '600',
    },
    scrollView: {
        flex: 1,
        paddingHorizontal: 16,
    },
    // Cart Screen
    emptyCartContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 32,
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
        marginBottom: 32,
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
    cartItemsContainer: {
        gap: 12,
        paddingVertical: 16,
    },
    cartItem: {
        flexDirection: 'row',
        backgroundColor: '#2a2016',
        borderRadius: 16,
        padding: 12,
        alignItems: 'center',
    },
    cartItemImage: {
        width: 80,
        height: 80,
        borderRadius: 12,
    },
    cartItemDetails: {
        flex: 1,
        marginLeft: 12,
    },
    cartItemName: {
        color: 'white',
        fontSize: 16,
        fontWeight: '700',
        marginBottom: 4,
    },
    cartItemDescription: {
        color: '#9ca3af',
        fontSize: 12,
        marginBottom: 8,
    },
    cartItemActions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    quantityControls: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#393028',
        borderRadius: 8,
        paddingHorizontal: 8,
        paddingVertical: 4,
        gap: 12,
    },
    quantityText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
        minWidth: 24,
        textAlign: 'center',
    },
    cartItemPrice: {
        color: '#ec7f13',
        fontSize: 16,
        fontWeight: '700',
    },
    summaryContainer: {
        backgroundColor: '#2a2016',
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
    },
    summaryTitle: {
        color: 'white',
        fontSize: 18,
        fontWeight: '700',
        marginBottom: 16,
    },
    summaryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    summaryRowText: {
        color: '#9ca3af',
        fontSize: 14,
    },
    divider: {
        height: 1,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        marginVertical: 12,
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    totalLabel: {
        color: 'white',
        fontSize: 18,
        fontWeight: '700',
    },
    totalValue: {
        color: '#ec7f13',
        fontSize: 20,
        fontWeight: '700',
    },
    // Edit Screen
    editItemImage: {
        width: '100%',
        height: 200,
        borderRadius: 16,
        marginTop: 16,
    },
    editDetails: {
        padding: 16,
    },
    editItemName: {
        color: 'white',
        fontSize: 24,
        fontWeight: '700',
        marginBottom: 8,
    },
    editItemDescription: {
        color: '#9ca3af',
        fontSize: 16,
        marginBottom: 16,
    },
    editItemPrice: {
        color: '#ec7f13',
        fontSize: 20,
        fontWeight: '700',
        marginBottom: 24,
    },
    editSection: {
        marginBottom: 24,
    },
    sectionTitle: {
        color: 'white',
        fontSize: 18,
        fontWeight: '700',
        marginBottom: 12,
    },
    quantityStepper: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#393028',
        borderRadius: 12,
        paddingHorizontal: 20,
        paddingVertical: 12,
        maxWidth: 200,
    },
    quantityValue: {
        color: 'white',
        fontSize: 20,
        fontWeight: '700',
        minWidth: 40,
        textAlign: 'center',
    },
    spiceOptions: {
        flexDirection: 'row',
        gap: 12,
    },
    spiceOption: {
        flex: 1,
        backgroundColor: '#393028',
        paddingVertical: 12,
        borderRadius: 8,
        alignItems: 'center',
        borderWidth: 2,
        borderColor: 'transparent',
    },
    selectedSpiceOption: {
        borderColor: '#ec7f13',
        backgroundColor: 'rgba(236, 127, 19, 0.1)',
    },
    spiceOptionText: {
        color: '#9ca3af',
        fontSize: 14,
        fontWeight: '600',
    },
    selectedSpiceOptionText: {
        color: '#ec7f13',
    },
    extraOption: {
        backgroundColor: '#393028',
        padding: 16,
        borderRadius: 8,
        marginBottom: 8,
        borderWidth: 2,
        borderColor: 'transparent',
    },
    selectedExtraOption: {
        borderColor: '#ec7f13',
        backgroundColor: 'rgba(236, 127, 19, 0.1)',
    },
    extraText: {
        color: '#9ca3af',
        fontSize: 14,
        fontWeight: '600',
    },
    selectedExtraText: {
        color: '#ec7f13',
    },
    instructionsInput: {
        backgroundColor: '#393028',
        borderRadius: 8,
        padding: 16,
        color: 'white',
        minHeight: 100,
        textAlignVertical: 'top',
    },
    // Checkout Screen
    checkoutSection: {
        backgroundColor: '#2a2016',
        borderRadius: 16,
        padding: 16,
        marginVertical: 12,
    },
    checkoutItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    paymentOption: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#393028',
        padding: 16,
        borderRadius: 8,
        marginBottom: 8,
        borderWidth: 2,
        borderColor: 'transparent',
    },
    selectedPaymentOption: {
        borderColor: '#ec7f13',
        backgroundColor: 'rgba(236, 127, 19, 0.1)',
    },
    paymentOptionText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
        flex: 1,
        marginLeft: 12,
    },
    termsContainer: {
        padding: 16,
        marginTop: 16,
    },
    termsText: {
        color: '#9ca3af',
        fontSize: 12,
        textAlign: 'center',
    },
    // Footer
    footer: {
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255, 255, 255, 0.1)',
    },
    checkoutButton: {
        backgroundColor: '#ec7f13',
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    checkoutButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '700',
    },
    updateButton: {
        backgroundColor: '#ec7f13',
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    updateButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '700',
    },
    placeOrderButton: {
        backgroundColor: '#ec7f13',
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    disabledButton: {
        opacity: 0.6,
    },
    placeOrderButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '700',
    },
});