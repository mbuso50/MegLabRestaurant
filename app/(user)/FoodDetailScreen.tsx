import React, { useState, useRef, useEffect } from 'react';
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
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { fetchMenuItemById } from '../../src/services/menuService';
import { MenuItem } from '../../src/types/menu';
import { useCart } from '../../src/context/CartContext';
import { CartItem } from '../../src/types';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Spice level options
const spiceLevels = [
    { id: 'mild', label: 'Mild', icon: 'spa' },
    { id: 'medium', label: 'Medium', icon: 'whatshot', selected: true },
    { id: 'reaper', label: 'Reaper', icon: 'local-fire-department' },
];

// Add-on options
const addOns = [
    { id: 'bacon', label: 'Crispy Bacon', price: 2.00, selected: false },
    { id: 'cheese', label: 'Extra Cheese', price: 1.00, selected: false },
    { id: 'avocado', label: 'Avocado Slices', price: 1.50, selected: false },
];

export default function FoodDetailScreen() {
    const router = useRouter();
    const params = useLocalSearchParams();
    const { addItem } = useCart();

    const [quantity, setQuantity] = useState(1);
    const [selectedSpice, setSelectedSpice] = useState('medium');
    const [extras, setExtras] = useState(addOns);
    const [specialInstructions, setSpecialInstructions] = useState('');
    const [isFavorite, setIsFavorite] = useState(false);
    const [loading, setLoading] = useState(true);
    const [foodItem, setFoodItem] = useState<MenuItem | null>(null);
    const [addingToCart, setAddingToCart] = useState(false);
    const scrollRef = useRef<ScrollView>(null);

    // Get item ID from params
    const itemId = params.id as string;

    // Fetch the actual menu item
    useEffect(() => {
        fetchMenuItem();
    }, [itemId]);

    const fetchMenuItem = async () => {
        try {
            setLoading(true);
            if (!itemId) {
                Alert.alert('Error', 'No item ID provided');
                router.back();
                return;
            }

            const item = await fetchMenuItemById(itemId);
            if (item) {
                setFoodItem(item);
            } else {
                Alert.alert('Error', 'Item not found');
                router.back();
            }
        } catch (error) {
            console.error('Error fetching menu item:', error);
            Alert.alert('Error', 'Failed to load menu item');
            router.back();
        } finally {
            setLoading(false);
        }
    };

    const handleBack = () => {
        router.back();
    };

    const handleToggleFavorite = () => {
        setIsFavorite(!isFavorite);
    };

    const handleIncreaseQuantity = () => {
        setQuantity(prev => prev + 1);
    };

    const handleDecreaseQuantity = () => {
        if (quantity > 1) {
            setQuantity(prev => prev - 1);
        }
    };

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

    const handleAddToOrder = async () => {
        if (!foodItem) return;

        setAddingToCart(true);

        try {
            // Get selected extras
            const selectedExtras = extras.filter(extra => extra.selected);

            // Create cart item
            const cartItem: CartItem = {
                id: `cart-${Date.now()}-${foodItem.id}`,
                itemId: foodItem.id,
                name: foodItem.name,
                description: foodItem.description,
                price: foodItem.price + selectedExtras.reduce((sum, extra) => sum + extra.price, 0),
                originalPrice: foodItem.price,
                quantity: quantity,
                image: foodItem.image || 'https://via.placeholder.com/150',
                category: foodItem.category || 'Main Course',
                size: 'regular',
                // Convert topping objects to string array for compatibility
                toppings: selectedExtras.map(extra => extra.label),
                // Store full topping objects separately
                toppingObjects: selectedExtras.map(extra => ({
                    id: extra.id,
                    name: extra.label,
                    price: extra.price,
                    selected: true
                })),
                specialInstructions: specialInstructions,
                spiceLevel: selectedSpice,
                notes: specialInstructions,
            };

            // Add to cart context
            addItem(cartItem);

            // Show success message
            Alert.alert(
                'Added to Cart!',
                `${quantity}x ${foodItem.name} has been added to your cart.`,
                [
                    {
                        text: 'Continue Shopping',
                        style: 'default',
                        onPress: () => router.back()
                    },
                    {
                        text: 'View Cart',
                        style: 'default',
                        onPress: () => router.push('/(user)/CartScreen')
                    }
                ]
            );

        } catch (error) {
            console.error('Error adding to cart:', error);
            Alert.alert('Error', 'Failed to add item to cart');
        } finally {
            setAddingToCart(false);
        }
    };

    // Calculate total price
    const calculateTotal = () => {
        if (!foodItem) return 0;
        const basePrice = foodItem.price;
        const extrasTotal = extras
            .filter(extra => extra.selected)
            .reduce((sum, extra) => sum + extra.price, 0);
        return (basePrice + extrasTotal) * quantity;
    };

    if (loading) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#ec7f13" />
                    <Text style={styles.loadingText}>Loading...</Text>
                </View>
            </SafeAreaView>
        );
    }

    if (!foodItem) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.errorContainer}>
                    <MaterialIcons name="error-outline" size={64} color="#ec7f13" />
                    <Text style={styles.errorText}>Item not found</Text>
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={handleBack}
                    >
                        <Text style={styles.backButtonText}>Go Back</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    // Format price as South African Rands
    const formatPrice = (price: number) => {
        return `R${price.toFixed(2)}`;
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

            {/* Hero Section with Header Image and Overlay Navigation */}
            <View style={styles.heroContainer}>
                <Image
                    source={{ uri: foodItem.image || 'https://via.placeholder.com/150' }}
                    style={styles.heroImage}
                    resizeMode="cover"
                />

                {/* Gradient overlay at bottom */}
                <LinearGradient
                    colors={['transparent', 'rgba(34, 25, 16, 0.3)', '#221910']}
                    style={styles.heroGradient}
                />

                {/* Navigation Overlay */}
                <View style={styles.navigationOverlay}>
                    <TouchableOpacity
                        style={styles.navButton}
                        onPress={handleBack}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                        <MaterialIcons name="arrow-back" size={24} color="white" />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.navButton}
                        onPress={handleToggleFavorite}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                        <MaterialIcons
                            name={isFavorite ? "favorite" : "favorite-outline"}
                            size={24}
                            color={isFavorite ? "#ec7f13" : "white"}
                        />
                    </TouchableOpacity>
                </View>
            </View>

            {/* Scrollable Content */}
            <ScrollView
                ref={scrollRef}
                style={styles.scrollView}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {/* Header Info Card */}
                <View style={styles.headerCard}>
                    <View style={styles.headerTitleRow}>
                        <Text style={styles.itemName} numberOfLines={2}>
                            {foodItem.name}
                        </Text>
                        <View style={styles.priceBadge}>
                            <Text style={styles.priceText}>{formatPrice(foodItem.price)}</Text>
                        </View>
                    </View>

                    <View style={styles.itemInfoRow}>
                        {/* Rating */}
                        {(foodItem.rating || 0) > 0 && (
                            <>
                                <View style={styles.infoItem}>
                                    <MaterialIcons name="star" size={18} color="#fbbf24" />
                                    <Text style={styles.infoText}>
                                        {foodItem.rating?.toFixed(1) || 'N/A'}
                                        <Text style={styles.infoSubtext}>
                                            ({foodItem.ratingCount || 0})
                                        </Text>
                                    </Text>
                                </View>
                                <View style={styles.infoSeparator} />
                            </>
                        )}

                        {/* Preparation Time */}
                        {foodItem.preparationTime && (
                            <>
                                <View style={styles.infoItem}>
                                    <MaterialIcons name="schedule" size={18} color="#9ca3af" />
                                    <Text style={styles.infoText}>{foodItem.preparationTime} min</Text>
                                </View>
                                <View style={styles.infoSeparator} />
                            </>
                        )}

                        {/* Calories */}
                        {(foodItem.calories || 0) > 0 && (
                            <>
                                <View style={styles.infoItem}>
                                    <MaterialIcons name="local-fire-department" size={18} color="#ef4444" />
                                    <Text style={styles.infoText}>{foodItem.calories} kcal</Text>
                                </View>
                                <View style={styles.infoSeparator} />
                            </>
                        )}

                        {/* Province/Tags */}
                        {foodItem.province && (
                            <View style={styles.infoItem}>
                                <MaterialIcons name="location-on" size={18} color="#ec7f13" />
                                <Text style={styles.infoText}>{foodItem.province}</Text>
                            </View>
                        )}
                    </View>

                    <Text style={styles.itemDescription}>
                        {foodItem.description}
                    </Text>

                    {/* Category/Tags */}
                    {(foodItem.category || (foodItem.tags && foodItem.tags.length > 0)) && (
                        <View style={styles.tagsContainer}>
                            {foodItem.category && (
                                <View style={styles.categoryChip}>
                                    <Text style={styles.categoryChipText}>{foodItem.category}</Text>
                                </View>
                            )}
                            {foodItem.tags?.slice(0, 3).map((tag, index) => (
                                <View key={index} style={styles.tagChip}>
                                    <Text style={styles.tagChipText}>{tag}</Text>
                                </View>
                            ))}
                        </View>
                    )}
                </View>

                {/* Spice Level Section */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <View style={styles.sectionTitleContainer}>
                            <Text style={styles.sectionTitle}>Spice Level</Text>
                            <View style={styles.requiredBadge}>
                                <Text style={styles.requiredText}>Required</Text>
                            </View>
                        </View>
                    </View>

                    <View style={styles.spiceLevelGrid}>
                        {spiceLevels.map(spice => (
                            <TouchableOpacity
                                key={spice.id}
                                style={[
                                    styles.spiceOption,
                                    selectedSpice === spice.id && styles.selectedSpiceOption,
                                ]}
                                onPress={() => handleSpiceSelect(spice.id)}
                                activeOpacity={0.8}
                            >
                                <View style={styles.spiceIconContainer}>
                                    <MaterialIcons
                                        name={spice.icon as any}
                                        size={20}
                                        color={selectedSpice === spice.id ? "white" : "#9ca3af"}
                                    />
                                </View>
                                <Text style={[
                                    styles.spiceOptionText,
                                    selectedSpice === spice.id && styles.selectedSpiceOptionText,
                                ]}>
                                    {spice.label}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* Add-ons Section */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <View style={styles.sectionTitleContainer}>
                            <Text style={styles.sectionTitle}>Extras</Text>
                            <Text style={styles.optionalText}>Optional</Text>
                        </View>
                    </View>

                    <View style={styles.addOnsList}>
                        {extras.map(extra => (
                            <TouchableOpacity
                                key={extra.id}
                                style={[
                                    styles.addOnItem,
                                    extra.selected && styles.selectedAddOnItem,
                                ]}
                                onPress={() => handleExtraToggle(extra.id)}
                                activeOpacity={0.8}
                            >
                                <View style={styles.addOnLeft}>
                                    <View style={styles.checkboxContainer}>
                                        <View style={[
                                            styles.checkbox,
                                            extra.selected && styles.checkedCheckbox,
                                        ]}>
                                            {extra.selected && (
                                                <MaterialIcons name="check" size={16} color="white" />
                                            )}
                                        </View>
                                    </View>
                                    <Text style={[
                                        styles.addOnLabel,
                                        extra.selected && styles.selectedAddOnLabel,
                                    ]}>
                                        {extra.label}
                                    </Text>
                                </View>
                                <Text style={styles.addOnPrice}>+{formatPrice(extra.price)}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* Special Instructions Section */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Special Instructions</Text>
                    </View>
                    <View style={styles.instructionsContainer}>
                        <TextInput
                            style={styles.instructionsInput}
                            placeholder="e.g. No onions, sauce on the side..."
                            placeholderTextColor="#6b7280"
                            value={specialInstructions}
                            onChangeText={setSpecialInstructions}
                            multiline
                            numberOfLines={4}
                            maxLength={100}
                        />
                        <View style={styles.charCountContainer}>
                            <Text style={styles.charCount}>
                                {specialInstructions.length}/100
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Bottom spacer for sticky button */}
                <View style={styles.bottomSpacer} />
            </ScrollView>

            {/* Sticky Bottom Action Bar */}
            <View style={styles.bottomActionBar}>
                <LinearGradient
                    colors={['#221910', 'rgba(34, 25, 16, 0.95)', 'rgba(34, 25, 16, 0.9)']}
                    style={styles.bottomGradient}
                />

                <View style={styles.bottomContent}>
                    {/* Quantity Stepper */}
                    <View style={styles.quantityStepper}>
                        <TouchableOpacity
                            style={[styles.quantityButton, quantity <= 1 && styles.quantityButtonDisabled]}
                            onPress={handleDecreaseQuantity}
                            disabled={quantity <= 1}
                        >
                            <MaterialIcons
                                name="remove"
                                size={24}
                                color={quantity <= 1 ? "#6b7280" : "white"}
                            />
                        </TouchableOpacity>
                        <View style={styles.quantityValueContainer}>
                            <Text style={styles.quantityText}>{quantity}</Text>
                        </View>
                        <TouchableOpacity
                            style={styles.quantityButton}
                            onPress={handleIncreaseQuantity}
                        >
                            <MaterialIcons name="add" size={24} color="white" />
                        </TouchableOpacity>
                    </View>

                    {/* Add to Order Button */}
                    <TouchableOpacity
                        style={[styles.addToOrderButton, !foodItem && styles.addToOrderButtonDisabled]}
                        onPress={handleAddToOrder}
                        activeOpacity={0.9}
                        disabled={!foodItem || addingToCart}
                    >
                        {addingToCart ? (
                            <ActivityIndicator size="small" color="white" />
                        ) : (
                            <View style={styles.addToOrderContent}>
                                <Text style={styles.addToOrderText}>Add to Cart</Text>
                                <Text style={styles.addToOrderPrice}>
                                    {formatPrice(calculateTotal())}
                                </Text>
                            </View>
                        )}
                    </TouchableOpacity>
                </View>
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
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#221910',
    },
    loadingText: {
        color: '#ec7f13',
        marginTop: 16,
        fontSize: 16,
        fontWeight: '500',
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
        backgroundColor: '#221910',
    },
    errorText: {
        color: '#ec7f13',
        fontSize: 18,
        fontWeight: '600',
        marginTop: 16,
        marginBottom: 24,
        textAlign: 'center',
    },
    backButton: {
        backgroundColor: '#ec7f13',
        paddingHorizontal: 32,
        paddingVertical: 14,
        borderRadius: 12,
        minWidth: 120,
        alignItems: 'center',
    },
    backButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
    },
    heroContainer: {
        height: SCREEN_HEIGHT * 0.4,
        width: '100%',
        overflow: 'hidden',
        borderBottomLeftRadius: 32,
        borderBottomRightRadius: 32,
        position: 'relative',
    },
    heroImage: {
        width: '100%',
        height: '100%',
    },
    heroGradient: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: '50%',
    },
    navigationOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingTop: StatusBar.currentHeight ? StatusBar.currentHeight + 10 : 48,
        paddingBottom: 16,
    },
    navButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 4,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 20,
    },
    headerCard: {
        backgroundColor: '#2c2219',
        borderRadius: 20,
        padding: 24,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.08)',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
    },
    headerTitleRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 16,
        gap: 16,
    },
    itemName: {
        color: 'white',
        fontSize: 28,
        fontWeight: '700',
        flex: 1,
        lineHeight: 34,
        letterSpacing: -0.5,
    },
    priceBadge: {
        backgroundColor: 'rgba(236, 127, 19, 0.15)',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: 'rgba(236, 127, 19, 0.3)',
        minWidth: 90,
        alignItems: 'center',
    },
    priceText: {
        color: '#ec7f13',
        fontSize: 22,
        fontWeight: '800',
        letterSpacing: -0.5,
    },
    itemInfoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
        flexWrap: 'wrap',
        gap: 8,
    },
    infoItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 4,
    },
    infoText: {
        color: 'white',
        fontSize: 15,
        fontWeight: '500',
        letterSpacing: -0.2,
    },
    infoSubtext: {
        color: '#9ca3af',
        fontWeight: '400',
        fontSize: 13,
    },
    infoSeparator: {
        width: 1,
        height: 16,
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
        marginHorizontal: 4,
    },
    itemDescription: {
        color: '#d1d5db',
        fontSize: 16,
        lineHeight: 26,
        fontWeight: '400',
        marginBottom: 16,
        letterSpacing: -0.2,
    },
    tagsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
        marginTop: 4,
    },
    categoryChip: {
        backgroundColor: 'rgba(236, 127, 19, 0.15)',
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: 'rgba(236, 127, 19, 0.3)',
    },
    categoryChipText: {
        color: '#ec7f13',
        fontSize: 13,
        fontWeight: '700',
        letterSpacing: 0.3,
    },
    tagChip: {
        backgroundColor: 'rgba(255, 255, 255, 0.08)',
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    tagChipText: {
        color: '#d1d5db',
        fontSize: 13,
        fontWeight: '600',
        letterSpacing: 0.2,
    },
    section: {
        marginBottom: 28,
    },
    sectionHeader: {
        marginBottom: 16,
    },
    sectionTitleContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    sectionTitle: {
        color: 'white',
        fontSize: 20,
        fontWeight: '700',
        letterSpacing: -0.3,
    },
    requiredBadge: {
        backgroundColor: 'rgba(239, 68, 68, 0.15)',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: 'rgba(239, 68, 68, 0.3)',
    },
    requiredText: {
        color: '#ef4444',
        fontSize: 11,
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    optionalText: {
        color: '#9ca3af',
        fontSize: 13,
        fontWeight: '600',
        letterSpacing: 0.2,
    },
    spiceLevelGrid: {
        flexDirection: 'row',
        gap: 12,
        justifyContent: 'space-between',
    },
    spiceOption: {
        flex: 1,
        height: 56,
        borderRadius: 16,
        borderWidth: 2,
        borderColor: 'rgba(255, 255, 255, 0.1)',
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 12,
    },
    selectedSpiceOption: {
        backgroundColor: '#ec7f13',
        borderColor: '#ec7f13',
        shadowColor: '#ec7f13',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
    spiceIconContainer: {
        width: 28,
        height: 28,
        justifyContent: 'center',
        alignItems: 'center',
    },
    spiceOptionText: {
        color: '#9ca3af',
        fontSize: 14,
        fontWeight: '700',
        letterSpacing: 0.2,
    },
    selectedSpiceOptionText: {
        color: 'white',
    },
    addOnsList: {
        gap: 12,
    },
    addOnItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 18,
        borderRadius: 18,
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderWidth: 1.5,
        borderColor: 'rgba(255, 255, 255, 0.08)',
    },
    selectedAddOnItem: {
        backgroundColor: 'rgba(236, 127, 19, 0.1)',
        borderColor: '#ec7f13',
    },
    addOnLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        flex: 1,
    },
    checkboxContainer: {
        width: 22,
        height: 22,
        justifyContent: 'center',
        alignItems: 'center',
    },
    checkbox: {
        width: 22,
        height: 22,
        borderRadius: 7,
        borderWidth: 2,
        borderColor: 'rgba(255, 255, 255, 0.3)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    checkedCheckbox: {
        backgroundColor: '#ec7f13',
        borderColor: '#ec7f13',
    },
    addOnLabel: {
        color: 'white',
        fontSize: 16,
        fontWeight: '500',
        flex: 1,
        letterSpacing: -0.2,
    },
    selectedAddOnLabel: {
        color: '#ec7f13',
        fontWeight: '600',
    },
    addOnPrice: {
        color: '#ec7f13',
        fontSize: 17,
        fontWeight: '700',
        letterSpacing: -0.2,
    },
    instructionsContainer: {
        position: 'relative',
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: 18,
        borderWidth: 1.5,
        borderColor: 'rgba(255, 255, 255, 0.08)',
        overflow: 'hidden',
    },
    instructionsInput: {
        width: '100%',
        backgroundColor: 'transparent',
        color: 'white',
        padding: 18,
        paddingBottom: 40,
        fontSize: 16,
        minHeight: 140,
        textAlignVertical: 'top',
        lineHeight: 24,
        letterSpacing: -0.2,
    },
    charCountContainer: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        left: 0,
        paddingHorizontal: 18,
        paddingVertical: 12,
        backgroundColor: 'rgba(34, 25, 16, 0.8)',
        borderTopWidth: 1,
        borderTopColor: 'rgba(255, 255, 255, 0.05)',
    },
    charCount: {
        color: '#6b7280',
        fontSize: 13,
        fontWeight: '500',
        textAlign: 'right',
    },
    bottomSpacer: {
        height: 120,
    },
    bottomActionBar: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        paddingTop: 20,
        paddingHorizontal: 20,
        paddingBottom: Math.max(20, SCREEN_HEIGHT * 0.04),
        borderTopWidth: 1,
        borderTopColor: 'rgba(255, 255, 255, 0.08)',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 10,
    },
    bottomGradient: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
    },
    bottomContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
    },
    quantityStepper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.08)',
        borderRadius: 18,
        borderWidth: 1.5,
        borderColor: 'rgba(255, 255, 255, 0.1)',
        height: 60,
        paddingHorizontal: 6,
        minWidth: 130,
    },
    quantityButton: {
        width: 48,
        height: 48,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 14,
    },
    quantityButtonDisabled: {
        opacity: 0.5,
    },
    quantityValueContainer: {
        width: 30,
        alignItems: 'center',
    },
    quantityText: {
        color: 'white',
        fontSize: 20,
        fontWeight: '700',
        letterSpacing: -0.3,
    },
    addToOrderButton: {
        flex: 1,
        height: 60,
        backgroundColor: '#ec7f13',
        borderRadius: 18,
        shadowColor: '#ec7f13',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.4,
        shadowRadius: 12,
        elevation: 12,
        overflow: 'hidden',
        justifyContent: 'center',
    },
    addToOrderButtonDisabled: {
        backgroundColor: '#6b7280',
        shadowColor: '#6b7280',
    },
    addToOrderContent: {
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 24,
    },
    addToOrderText: {
        color: 'white',
        fontSize: 18,
        fontWeight: '700',
        letterSpacing: -0.3,
    },
    addToOrderPrice: {
        color: 'white',
        fontSize: 18,
        fontWeight: '800',
        letterSpacing: -0.3,
    },
});