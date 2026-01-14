import React, { useState, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    SafeAreaView,
    StatusBar,
    Dimensions,
    Modal,
    Animated,
    Switch,
    TextInput,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface FilterState {
    categories: {
        [key: string]: boolean;
    };
    priceRange: {
        min: number;
        max: number;
    };
    rating: number;
    prepTime: number;
    dietary: {
        vegetarian: boolean;
        vegan: boolean;
        glutenFree: boolean;
        spicy: boolean;
    };
    sortBy: 'popular' | 'rating' | 'price_low' | 'price_high' | 'delivery_time';
}

interface FilterModalProps {
    visible: boolean;
    onClose: () => void;
    onApplyFilters: (filters: FilterState) => void;
    initialFilters?: FilterState;
}

const defaultFilters: FilterState = {
    categories: {
        burgers: true,
        pizzas: true,
        sushi: true,
        pasta: true,
        salads: true,
        desserts: true,
        beverages: true,
        appetizers: true,
    },
    priceRange: {
        min: 0,
        max: 50,
    },
    rating: 0,
    prepTime: 60,
    dietary: {
        vegetarian: false,
        vegan: false,
        glutenFree: false,
        spicy: false,
    },
    sortBy: 'popular',
};

const categories = [
    { id: 'burgers', label: 'Burgers', icon: 'fastfood' },
    { id: 'pizzas', label: 'Pizzas', icon: 'local-pizza' },
    { id: 'sushi', label: 'Sushi', icon: 'set-meal' },
    { id: 'pasta', label: 'Pasta', icon: 'dinner-dining' },
    { id: 'salads', label: 'Salads', icon: 'restaurant' },
    { id: 'desserts', label: 'Desserts', icon: 'cake' },
    { id: 'beverages', label: 'Beverages', icon: 'local-cafe' },
    { id: 'appetizers', label: 'Appetizers', icon: 'tapas' },
];

const dietaryOptions = [
    { id: 'vegetarian', label: 'Vegetarian', icon: 'eco' },
    { id: 'vegan', label: 'Vegan', icon: 'spa' },
    { id: 'glutenFree', label: 'Gluten-Free', icon: 'health-and-safety' },
    { id: 'spicy', label: 'Spicy', icon: 'local-fire-department' },
];

const sortOptions = [
    { id: 'popular', label: 'Most Popular' },
    { id: 'rating', label: 'Highest Rated' },
    { id: 'price_low', label: 'Price: Low to High' },
    { id: 'price_high', label: 'Price: High to Low' },
    { id: 'delivery_time', label: 'Fastest Delivery' },
];

const priceRanges = [
    { label: 'Under $10', min: 0, max: 10 },
    { label: '$10 - $20', min: 10, max: 20 },
    { label: '$20 - $30', min: 20, max: 30 },
    { label: 'Over $30', min: 30, max: 50 },
];

const ratingOptions = [
    { label: 'Any', value: 0 },
    { label: '4.0+', value: 4 },
    { label: '4.5+', value: 4.5 },
];

const prepTimeOptions = [
    { label: 'Any', value: 60 },
    { label: 'Under 15 min', value: 15 },
    { label: 'Under 30 min', value: 30 },
    { label: 'Under 45 min', value: 45 },
];

export default function FilterModal({ visible, onClose, onApplyFilters, initialFilters }: FilterModalProps) {
    const router = useRouter();
    const [filters, setFilters] = useState<FilterState>(initialFilters || defaultFilters);
    const [selectedPriceRange, setSelectedPriceRange] = useState<number | null>(null);
    const [customPrice, setCustomPrice] = useState({
        min: filters.priceRange.min.toString(),
        max: filters.priceRange.max.toString(),
    });
    const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;

    // Animate modal
    React.useEffect(() => {
        if (visible) {
            Animated.timing(slideAnim, {
                toValue: 0,
                duration: 300,
                useNativeDriver: true,
            }).start();
        } else {
            Animated.timing(slideAnim, {
                toValue: SCREEN_HEIGHT,
                duration: 300,
                useNativeDriver: true,
            }).start();
        }
    }, [visible]);

    const handleCategoryToggle = (categoryId: string) => {
        setFilters(prev => ({
            ...prev,
            categories: {
                ...prev.categories,
                [categoryId]: !prev.categories[categoryId],
            },
        }));
    };

    const handleDietaryToggle = (dietaryId: keyof FilterState['dietary']) => {
        setFilters(prev => ({
            ...prev,
            dietary: {
                ...prev.dietary,
                [dietaryId]: !prev.dietary[dietaryId],
            },
        }));
    };

    const handleSortSelect = (sortId: FilterState['sortBy']) => {
        setFilters(prev => ({
            ...prev,
            sortBy: sortId,
        }));
    };

    const handlePriceRangeSelect = (index: number) => {
        if (selectedPriceRange === index) {
            setSelectedPriceRange(null);
            setFilters(prev => ({
                ...prev,
                priceRange: { min: 0, max: 50 },
            }));
        } else {
            setSelectedPriceRange(index);
            const range = priceRanges[index];
            setFilters(prev => ({
                ...prev,
                priceRange: { min: range.min, max: range.max },
            }));
            setCustomPrice({ min: range.min.toString(), max: range.max.toString() });
        }
    };

    const handleCustomPriceChange = (type: 'min' | 'max', value: string) => {
        const numValue = value === '' ? 0 : parseInt(value, 10);
        if (isNaN(numValue)) return;

        setCustomPrice(prev => ({
            ...prev,
            [type]: value,
        }));

        if (numValue >= 0 && numValue <= 50) {
            setFilters(prev => ({
                ...prev,
                priceRange: {
                    ...prev.priceRange,
                    [type]: numValue,
                },
            }));
            setSelectedPriceRange(null);
        }
    };

    const handleRatingSelect = (rating: number) => {
        setFilters(prev => ({
            ...prev,
            rating,
        }));
    };

    const handlePrepTimeSelect = (time: number) => {
        setFilters(prev => ({
            ...prev,
            prepTime: time,
        }));
    };

    const handleReset = () => {
        setFilters(defaultFilters);
        setSelectedPriceRange(null);
        setCustomPrice({ min: '0', max: '50' });
    };

    const handleApply = () => {
        onApplyFilters(filters);
        onClose();
    };

    const getActiveFilterCount = () => {
        let count = 0;

        // Count selected categories
        const selectedCategories = Object.values(filters.categories).filter(Boolean).length;
        if (selectedCategories !== Object.keys(filters.categories).length) {
            count += 1;
        }

        // Count dietary restrictions
        const selectedDietary = Object.values(filters.dietary).filter(Boolean).length;
        count += selectedDietary;

        // Check if price range is not default
        if (filters.priceRange.min !== 0 || filters.priceRange.max !== 50) {
            count += 1;
        }

        // Check if rating filter is applied
        if (filters.rating > 0) {
            count += 1;
        }

        // Check if prep time filter is applied
        if (filters.prepTime !== 60) {
            count += 1;
        }

        return count;
    };

    const renderSectionHeader = (title: string, icon?: string) => (
        <View style={styles.sectionHeader}>
            {icon && <MaterialIcons name={icon as any} size={20} color="#ec7f13" />}
            <Text style={styles.sectionTitle}>{title}</Text>
        </View>
    );

    return (
        <Modal
            visible={visible}
            transparent
            animationType="none"
            onRequestClose={onClose}
        >
            <SafeAreaView style={styles.modalContainer}>
                <StatusBar barStyle="light-content" backgroundColor="rgba(0, 0, 0, 0.7)" />

                {/* Backdrop */}
                <TouchableOpacity
                    style={styles.backdrop}
                    activeOpacity={1}
                    onPress={onClose}
                />

                {/* Modal Content */}
                <Animated.View
                    style={[
                        styles.modalContent,
                        { transform: [{ translateY: slideAnim }] },
                    ]}
                >
                    <LinearGradient
                        colors={['#221910', '#2a2016']}
                        style={styles.gradientBackground}
                    >
                        {/* Header */}
                        <View style={styles.header}>
                            <View style={styles.headerLeft}>
                                <TouchableOpacity onPress={onClose}>
                                    <MaterialIcons name="close" size={24} color="white" />
                                </TouchableOpacity>
                                <Text style={styles.headerTitle}>Filters</Text>
                            </View>
                            <View style={styles.headerRight}>
                                {getActiveFilterCount() > 0 && (
                                    <View style={styles.filterCountBadge}>
                                        <Text style={styles.filterCountText}>
                                            {getActiveFilterCount()}
                                        </Text>
                                    </View>
                                )}
                                <TouchableOpacity onPress={handleReset}>
                                    <Text style={styles.resetText}>Reset</Text>
                                </TouchableOpacity>
                            </View>
                        </View>

                        <ScrollView
                            style={styles.scrollView}
                            showsVerticalScrollIndicator={false}
                            contentContainerStyle={styles.scrollContent}
                        >
                            {/* Sort By */}
                            <View style={styles.section}>
                                {renderSectionHeader('Sort By', 'sort')}
                                <View style={styles.sortOptions}>
                                    {sortOptions.map(option => (
                                        <TouchableOpacity
                                            key={option.id}
                                            style={[
                                                styles.sortOption,
                                                filters.sortBy === option.id && styles.sortOptionActive,
                                            ]}
                                            onPress={() => handleSortSelect(option.id as FilterState['sortBy'])}
                                        >
                                            <Text style={[
                                                styles.sortOptionText,
                                                filters.sortBy === option.id && styles.sortOptionTextActive,
                                            ]}>
                                                {option.label}
                                            </Text>
                                            {filters.sortBy === option.id && (
                                                <MaterialIcons name="check" size={18} color="#ec7f13" />
                                            )}
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>

                            {/* Categories */}
                            <View style={styles.section}>
                                {renderSectionHeader('Categories', 'category')}
                                <View style={styles.categoriesGrid}>
                                    {categories.map(category => (
                                        <TouchableOpacity
                                            key={category.id}
                                            style={[
                                                styles.categoryChip,
                                                filters.categories[category.id] && styles.categoryChipActive,
                                            ]}
                                            onPress={() => handleCategoryToggle(category.id)}
                                        >
                                            <MaterialIcons
                                                name={category.icon as any}
                                                size={18}
                                                color={filters.categories[category.id] ? 'white' : '#9ca3af'}
                                            />
                                            <Text style={[
                                                styles.categoryLabel,
                                                filters.categories[category.id] && styles.categoryLabelActive,
                                            ]}>
                                                {category.label}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>

                            {/* Price Range */}
                            <View style={styles.section}>
                                {renderSectionHeader('Price Range', 'attach-money')}

                                {/* Quick Select */}
                                <View style={styles.priceRangeQuickSelect}>
                                    {priceRanges.map((range, index) => (
                                        <TouchableOpacity
                                            key={index}
                                            style={[
                                                styles.priceRangeChip,
                                                selectedPriceRange === index && styles.priceRangeChipActive,
                                            ]}
                                            onPress={() => handlePriceRangeSelect(index)}
                                        >
                                            <Text style={[
                                                styles.priceRangeChipText,
                                                selectedPriceRange === index && styles.priceRangeChipTextActive,
                                            ]}>
                                                {range.label}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>

                                {/* Custom Range */}
                                <View style={styles.customPriceContainer}>
                                    <Text style={styles.customPriceLabel}>Custom Range:</Text>
                                    <View style={styles.customPriceInputs}>
                                        <View style={styles.priceInputGroup}>
                                            <Text style={styles.priceInputPrefix}>$</Text>
                                            <TextInput
                                                style={styles.priceInput}
                                                value={customPrice.min}
                                                onChangeText={(value) => handleCustomPriceChange('min', value)}
                                                keyboardType="numeric"
                                                placeholder="Min"
                                                placeholderTextColor="#6b7280"
                                            />
                                        </View>
                                        <Text style={styles.priceRangeSeparator}>to</Text>
                                        <View style={styles.priceInputGroup}>
                                            <Text style={styles.priceInputPrefix}>$</Text>
                                            <TextInput
                                                style={styles.priceInput}
                                                value={customPrice.max}
                                                onChangeText={(value) => handleCustomPriceChange('max', value)}
                                                keyboardType="numeric"
                                                placeholder="Max"
                                                placeholderTextColor="#6b7280"
                                            />
                                        </View>
                                    </View>
                                </View>

                                {/* Price Display */}
                                <View style={styles.priceDisplay}>
                                    <Text style={styles.priceDisplayText}>
                                        ${filters.priceRange.min} - ${filters.priceRange.max}
                                    </Text>
                                </View>
                            </View>

                            {/* Rating */}
                            <View style={styles.section}>
                                {renderSectionHeader('Minimum Rating', 'star')}
                                <View style={styles.ratingOptions}>
                                    {ratingOptions.map(option => (
                                        <TouchableOpacity
                                            key={option.value}
                                            style={[
                                                styles.ratingChip,
                                                filters.rating === option.value && styles.ratingChipActive,
                                            ]}
                                            onPress={() => handleRatingSelect(option.value)}
                                        >
                                            {option.value > 0 ? (
                                                <View style={styles.ratingWithStars}>
                                                    <MaterialIcons name="star" size={16} color="#fbbf24" />
                                                    <Text style={[
                                                        styles.ratingChipText,
                                                        filters.rating === option.value && styles.ratingChipTextActive,
                                                    ]}>
                                                        {option.label}
                                                    </Text>
                                                </View>
                                            ) : (
                                                <Text style={[
                                                    styles.ratingChipText,
                                                    filters.rating === option.value && styles.ratingChipTextActive,
                                                ]}>
                                                    {option.label}
                                                </Text>
                                            )}
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>

                            {/* Preparation Time */}
                            <View style={styles.section}>
                                {renderSectionHeader('Max Preparation Time', 'access-time')}
                                <View style={styles.prepTimeOptions}>
                                    {prepTimeOptions.map(option => (
                                        <TouchableOpacity
                                            key={option.value}
                                            style={[
                                                styles.prepTimeChip,
                                                filters.prepTime === option.value && styles.prepTimeChipActive,
                                            ]}
                                            onPress={() => handlePrepTimeSelect(option.value)}
                                        >
                                            <Text style={[
                                                styles.prepTimeChipText,
                                                filters.prepTime === option.value && styles.prepTimeChipTextActive,
                                            ]}>
                                                {option.label}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>

                            {/* Dietary Restrictions */}
                            <View style={styles.section}>
                                {renderSectionHeader('Dietary Preferences', 'restaurant-menu')}
                                <View style={styles.dietaryGrid}>
                                    {dietaryOptions.map(option => (
                                        <View key={option.id} style={styles.dietaryOption}>
                                            <View style={styles.dietaryOptionLeft}>
                                                <MaterialIcons
                                                    name={option.icon as any}
                                                    size={18}
                                                    color={filters.dietary[option.id as keyof FilterState['dietary']] ? '#ec7f13' : '#9ca3af'}
                                                />
                                                <Text style={[
                                                    styles.dietaryLabel,
                                                    filters.dietary[option.id as keyof FilterState['dietary']] && styles.dietaryLabelActive,
                                                ]}>
                                                    {option.label}
                                                </Text>
                                            </View>
                                            <Switch
                                                value={filters.dietary[option.id as keyof FilterState['dietary']]}
                                                onValueChange={() => handleDietaryToggle(option.id as keyof FilterState['dietary'])}
                                                trackColor={{ false: '#393028', true: '#ec7f13' }}
                                                thumbColor="white"
                                                ios_backgroundColor="#393028"
                                            />
                                        </View>
                                    ))}
                                </View>
                            </View>

                            {/* Bottom Spacer */}
                            <View style={styles.bottomSpacer} />
                        </ScrollView>

                        {/* Apply Button */}
                        <LinearGradient
                            colors={['transparent', 'rgba(34, 25, 16, 0.8)', '#221910']}
                            style={styles.applyButtonContainer}
                        >
                            <TouchableOpacity
                                style={styles.applyButton}
                                onPress={handleApply}
                            >
                                <Text style={styles.applyButtonText}>
                                    Apply Filters {getActiveFilterCount() > 0 && `(${getActiveFilterCount()})`}
                                </Text>
                            </TouchableOpacity>
                        </LinearGradient>
                    </LinearGradient>
                </Animated.View>
            </SafeAreaView>
        </Modal>
    );
}

const styles = StyleSheet.create({
    modalContainer: {
        flex: 1,
        justifyContent: 'flex-end',
    },
    backdrop: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
    },
    modalContent: {
        height: SCREEN_HEIGHT * 0.85,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        overflow: 'hidden',
    },
    gradientBackground: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 16,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255, 255, 255, 0.05)',
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
    },
    headerTitle: {
        color: 'white',
        fontSize: 20,
        fontWeight: '700',
    },
    headerRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
    },
    filterCountBadge: {
        backgroundColor: '#ec7f13',
        width: 24,
        height: 24,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    filterCountText: {
        color: 'white',
        fontSize: 12,
        fontWeight: '700',
    },
    resetText: {
        color: '#ec7f13',
        fontSize: 16,
        fontWeight: '600',
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 120,
    },
    section: {
        marginBottom: 24,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 16,
    },
    sectionTitle: {
        color: 'white',
        fontSize: 16,
        fontWeight: '700',
    },
    sortOptions: {
        gap: 8,
    },
    sortOption: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#2a2016',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.05)',
    },
    sortOptionActive: {
        backgroundColor: 'rgba(236, 127, 19, 0.1)',
        borderColor: '#ec7f13',
    },
    sortOptionText: {
        color: '#9ca3af',
        fontSize: 14,
        fontWeight: '500',
    },
    sortOptionTextActive: {
        color: '#ec7f13',
        fontWeight: '600',
    },
    categoriesGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    categoryChip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: '#2a2016',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.05)',
    },
    categoryChipActive: {
        backgroundColor: 'rgba(236, 127, 19, 0.1)',
        borderColor: '#ec7f13',
    },
    categoryLabel: {
        color: '#9ca3af',
        fontSize: 12,
        fontWeight: '500',
    },
    categoryLabelActive: {
        color: '#ec7f13',
        fontWeight: '600',
    },
    priceRangeQuickSelect: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 16,
    },
    priceRangeChip: {
        backgroundColor: '#2a2016',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.05)',
    },
    priceRangeChipActive: {
        backgroundColor: 'rgba(236, 127, 19, 0.1)',
        borderColor: '#ec7f13',
    },
    priceRangeChipText: {
        color: '#9ca3af',
        fontSize: 12,
        fontWeight: '500',
    },
    priceRangeChipTextActive: {
        color: '#ec7f13',
        fontWeight: '600',
    },
    customPriceContainer: {
        marginBottom: 12,
    },
    customPriceLabel: {
        color: '#9ca3af',
        fontSize: 14,
        fontWeight: '500',
        marginBottom: 8,
    },
    customPriceInputs: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    priceInputGroup: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#2a2016',
        borderRadius: 8,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.05)',
        flex: 1,
    },
    priceInputPrefix: {
        color: '#9ca3af',
        fontSize: 14,
        fontWeight: '500',
        paddingHorizontal: 12,
    },
    priceInput: {
        flex: 1,
        color: 'white',
        fontSize: 14,
        fontWeight: '500',
        paddingVertical: 10,
        paddingRight: 12,
    },
    priceRangeSeparator: {
        color: '#9ca3af',
        fontSize: 14,
        fontWeight: '500',
    },
    priceDisplay: {
        alignItems: 'center',
        backgroundColor: 'rgba(236, 127, 19, 0.1)',
        paddingVertical: 8,
        borderRadius: 8,
    },
    priceDisplayText: {
        color: '#ec7f13',
        fontSize: 14,
        fontWeight: '700',
    },
    ratingOptions: {
        flexDirection: 'row',
        gap: 8,
    },
    ratingChip: {
        backgroundColor: '#2a2016',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.05)',
    },
    ratingChipActive: {
        backgroundColor: 'rgba(236, 127, 19, 0.1)',
        borderColor: '#ec7f13',
    },
    ratingChipText: {
        color: '#9ca3af',
        fontSize: 12,
        fontWeight: '500',
    },
    ratingChipTextActive: {
        color: '#ec7f13',
        fontWeight: '600',
    },
    ratingWithStars: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    prepTimeOptions: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    prepTimeChip: {
        backgroundColor: '#2a2016',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.05)',
    },
    prepTimeChipActive: {
        backgroundColor: 'rgba(236, 127, 19, 0.1)',
        borderColor: '#ec7f13',
    },
    prepTimeChipText: {
        color: '#9ca3af',
        fontSize: 12,
        fontWeight: '500',
    },
    prepTimeChipTextActive: {
        color: '#ec7f13',
        fontWeight: '600',
    },
    dietaryGrid: {
        gap: 12,
    },
    dietaryOption: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#2a2016',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.05)',
    },
    dietaryOptionLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    dietaryLabel: {
        color: '#9ca3af',
        fontSize: 14,
        fontWeight: '500',
    },
    dietaryLabelActive: {
        color: '#ec7f13',
        fontWeight: '600',
    },
    bottomSpacer: {
        height: 80,
    },
    applyButtonContainer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        paddingHorizontal: 20,
        paddingBottom: 24,
        paddingTop: 16,
    },
    applyButton: {
        backgroundColor: '#ec7f13',
        borderRadius: 12,
        paddingVertical: 16,
        alignItems: 'center',
        shadowColor: '#ec7f13',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
    applyButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '700',
    },
});