// app/(shared)/SearchAndFilter.tsx
import React, { useState, useEffect, useRef } from 'react';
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
    FlatList,
    Image,
    Keyboard,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// ===== TYPES AND INTERFACES =====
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

interface SearchHistoryItem {
    id: string;
    query: string;
    timestamp: string;
}

interface RestaurantItem {
    id: string;
    name: string;
    description: string;
    price: number;
    rating: number;
    prepTime: string;
    category: string;
    restaurant: string;
    image: string;
    tags: string[];
}

interface SearchAndFilterProps {
    // Modal mode props
    modalVisible?: boolean;
    onModalClose?: () => void;
    onApplyFilters?: (filters: FilterState) => void;
    initialFilters?: FilterState;

    // Search mode props
    searchMode?: 'modal' | 'screen';
}

// ===== DEFAULT DATA =====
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
    priceRange: { min: 0, max: 50 },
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

const restaurantItems: RestaurantItem[] = [
    {
        id: '1',
        name: 'Spicy Miso Ramen',
        description: 'Rich miso broth with spicy chili oil, chashu pork, bamboo shoots',
        price: 14.50,
        rating: 4.8,
        prepTime: '15 min',
        category: 'Ramen',
        restaurant: 'MegLab Ramen House',
        image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400',
        tags: ['spicy', 'popular', 'ramen'],
    },
    {
        id: '2',
        name: 'Classic Cheese Burger',
        description: 'Beef patty with cheddar cheese, lettuce, tomato, special sauce',
        price: 12.00,
        rating: 4.5,
        prepTime: '12 min',
        category: 'Burgers',
        restaurant: 'Burger Palace',
        image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w-400',
        tags: ['classic', 'beef'],
    },
    {
        id: '3',
        name: 'Margherita Pizza',
        description: 'Fresh mozzarella, tomato sauce, basil, olive oil',
        price: 16.00,
        rating: 4.7,
        prepTime: '20 min',
        category: 'Pizza',
        restaurant: 'Pizza Corner',
        image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=400',
        tags: ['vegetarian', 'italian'],
    },
    {
        id: '4',
        name: 'Chicken Tikka Masala',
        description: 'Grilled chicken in creamy tomato sauce with spices',
        price: 18.50,
        rating: 4.9,
        prepTime: '18 min',
        category: 'Indian',
        restaurant: 'Spice Garden',
        image: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=400',
        tags: ['spicy', 'indian', 'popular'],
    },
    {
        id: '5',
        name: 'California Roll',
        description: 'Crab, avocado, cucumber, sesame seeds',
        price: 10.00,
        rating: 4.4,
        prepTime: '10 min',
        category: 'Sushi',
        restaurant: 'Sushi Master',
        image: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=400',
        tags: ['sushi', 'seafood'],
    },
    {
        id: '6',
        name: 'Chocolate Lava Cake',
        description: 'Warm chocolate cake with molten center, vanilla ice cream',
        price: 8.50,
        rating: 4.8,
        prepTime: '8 min',
        category: 'Dessert',
        restaurant: 'Sweet Dreams',
        image: 'https://images.unsplash.com/photo-1624353365286-3f8d62dadadf?w=400',
        tags: ['dessert', 'chocolate'],
    },
];

const popularSearches = [
    'Burger', 'Pizza', 'Sushi', 'Ramen', 'Pasta',
    'Salad', 'Ice Cream', 'Coffee', 'Chicken', 'Vegetarian',
];

const quickCategories = [
    { id: 'all', label: 'All', icon: 'restaurant' },
    { id: 'burgers', label: 'Burgers', icon: 'fastfood' },
    { id: 'pizza', label: 'Pizza', icon: 'local-pizza' },
    { id: 'sushi', label: 'Sushi', icon: 'set-meal' },
    { id: 'ramen', label: 'Ramen', icon: 'ramen-dining' },
    { id: 'desserts', label: 'Desserts', icon: 'cake' },
    { id: 'drinks', label: 'Drinks', icon: 'local-cafe' },
    { id: 'salads', label: 'Salads', icon: 'restaurant-menu' },
];

// ===== MAIN COMPONENT =====
export default function SearchAndFilter({
    modalVisible = false,
    onModalClose,
    onApplyFilters,
    initialFilters,
    searchMode = 'screen'
}: SearchAndFilterProps) {
    const router = useRouter();

    // State Management
    const [activeMode, setActiveMode] = useState<'search' | 'filter'>('search');
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState<RestaurantItem[]>(restaurantItems);
    const [searchHistory, setSearchHistory] = useState<SearchHistoryItem[]>([
        { id: '1', query: 'Ramen', timestamp: '2 hours ago' },
        { id: '2', query: 'Burger', timestamp: 'Yesterday' },
        { id: '3', query: 'Pizza', timestamp: '2 days ago' },
        { id: '4', query: 'Sushi', timestamp: '1 week ago' },
    ]);
    const [showResults, setShowResults] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [isLoading, setIsLoading] = useState(false);
    const [filters, setFilters] = useState<FilterState>(initialFilters || defaultFilters);
    const [selectedPriceRange, setSelectedPriceRange] = useState<number | null>(null);
    const [customPrice, setCustomPrice] = useState({
        min: filters.priceRange.min.toString(),
        max: filters.priceRange.max.toString(),
    });

    // Refs
    const searchInputRef = useRef<TextInput>(null);
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;

    // Effects
    useEffect(() => {
        if (searchMode === 'screen') {
            const timer = setTimeout(() => {
                searchInputRef.current?.focus();
            }, 100);

            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 300,
                useNativeDriver: true,
            }).start();

            return () => clearTimeout(timer);
        }
    }, [searchMode]);

    useEffect(() => {
        if (searchMode === 'modal' && modalVisible) {
            Animated.timing(slideAnim, {
                toValue: 0,
                duration: 300,
                useNativeDriver: true,
            }).start();
        } else if (searchMode === 'modal') {
            Animated.timing(slideAnim, {
                toValue: SCREEN_HEIGHT,
                duration: 300,
                useNativeDriver: true,
            }).start();
        }
    }, [modalVisible, searchMode]);

    // ===== SEARCH FUNCTIONS =====
    const handleSearch = (text: string) => {
        setSearchQuery(text);

        if (text.trim() === '') {
            setSearchResults(restaurantItems);
            setShowResults(false);
            return;
        }

        setIsLoading(true);
        setShowResults(true);

        setTimeout(() => {
            const filteredResults = restaurantItems.filter(item =>
                item.name.toLowerCase().includes(text.toLowerCase()) ||
                item.description.toLowerCase().includes(text.toLowerCase()) ||
                item.category.toLowerCase().includes(text.toLowerCase()) ||
                item.restaurant.toLowerCase().includes(text.toLowerCase()) ||
                item.tags.some(tag => tag.toLowerCase().includes(text.toLowerCase()))
            );

            setSearchResults(filteredResults);
            setIsLoading(false);
        }, 300);
    };

    const handleClearSearch = () => {
        setSearchQuery('');
        setSearchResults(restaurantItems);
        setShowResults(false);
        searchInputRef.current?.focus();
    };

    const handleSearchSubmit = () => {
        if (searchQuery.trim()) {
            const newSearch: SearchHistoryItem = {
                id: Date.now().toString(),
                query: searchQuery,
                timestamp: 'Just now',
            };

            const updatedHistory = [
                newSearch,
                ...searchHistory.filter(item => item.query.toLowerCase() !== searchQuery.toLowerCase())
            ].slice(0, 5);

            setSearchHistory(updatedHistory);
            handleSearch(searchQuery);
            Keyboard.dismiss();
        }
    };

    const handlePopularSearch = (query: string) => {
        setSearchQuery(query);
        handleSearch(query);
    };

    const handleCategorySelect = (categoryId: string) => {
        setSelectedCategory(categoryId);
        setActiveMode('filter');

        if (categoryId === 'all') {
            setSearchResults(restaurantItems);
        } else {
            const filteredResults = restaurantItems.filter(item =>
                item.category.toLowerCase().includes(categoryId.toLowerCase())
            );
            setSearchResults(filteredResults);
        }

        setShowResults(true);
    };

    const handleClearHistory = () => {
        setSearchHistory([]);
    };

    const handleItemPress = (item: RestaurantItem) => {
        console.log('Item pressed:', item.name);
        // router.push(`/(user)/FoodDetail?id=${item.id}`);
    };

    // ===== FILTER FUNCTIONS =====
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

        setCustomPrice(prev => ({ ...prev, [type]: value }));

        if (numValue >= 0 && numValue <= 50) {
            setFilters(prev => ({
                ...prev,
                priceRange: { ...prev.priceRange, [type]: numValue },
            }));
            setSelectedPriceRange(null);
        }
    };

    const handleRatingSelect = (rating: number) => {
        setFilters(prev => ({ ...prev, rating }));
    };

    const handlePrepTimeSelect = (time: number) => {
        setFilters(prev => ({ ...prev, prepTime: time }));
    };

    const handleReset = () => {
        setFilters(defaultFilters);
        setSelectedPriceRange(null);
        setCustomPrice({ min: '0', max: '50' });
    };

    const handleApply = () => {
        if (onApplyFilters) onApplyFilters(filters);
        if (onModalClose) onModalClose();
        setActiveMode('search');
    };

    const getActiveFilterCount = () => {
        let count = 0;
        const selectedCategories = Object.values(filters.categories).filter(Boolean).length;
        if (selectedCategories !== Object.keys(filters.categories).length) count += 1;

        const selectedDietary = Object.values(filters.dietary).filter(Boolean).length;
        count += selectedDietary;

        if (filters.priceRange.min !== 0 || filters.priceRange.max !== 50) count += 1;
        if (filters.rating > 0) count += 1;
        if (filters.prepTime !== 60) count += 1;

        return count;
    };

    // ===== RENDER FUNCTIONS =====
    const renderSectionHeader = (title: string, icon?: string) => (
        <View style={styles.sectionHeader}>
            {icon && <MaterialIcons name={icon as any} size={20} color="#ec7f13" />}
            <Text style={styles.sectionTitle}>{title}</Text>
        </View>
    );

    const renderSearchItem = ({ item }: { item: RestaurantItem }) => (
        <TouchableOpacity
            style={styles.searchItem}
            onPress={() => handleItemPress(item)}
            activeOpacity={0.9}
        >
            <Image source={{ uri: item.image }} style={styles.itemImage} resizeMode="cover" />
            <View style={styles.itemDetails}>
                <View style={styles.itemHeader}>
                    <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
                    <Text style={styles.itemPrice}>${item.price.toFixed(2)}</Text>
                </View>
                <Text style={styles.itemRestaurant} numberOfLines={1}>{item.restaurant}</Text>
                <Text style={styles.itemDescription} numberOfLines={2}>{item.description}</Text>
                <View style={styles.itemFooter}>
                    <View style={styles.itemInfo}>
                        <View style={styles.ratingContainer}>
                            <MaterialIcons name="star" size={14} color="#fbbf24" />
                            <Text style={styles.ratingText}>{item.rating}</Text>
                        </View>
                        <Text style={styles.infoSeparator}>•</Text>
                        <Text style={styles.prepTime}>{item.prepTime}</Text>
                        <Text style={styles.infoSeparator}>•</Text>
                        <Text style={styles.categoryText}>{item.category}</Text>
                    </View>
                    <View style={styles.itemTags}>
                        {item.tags.slice(0, 2).map((tag: string, index: number) => (
                            <View key={index} style={styles.tag}>
                                <Text style={styles.tagText}>{tag}</Text>
                            </View>
                        ))}
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    );

    const renderEmptyResults = () => (
        <View style={styles.emptyResults}>
            <MaterialIcons name="search-off" size={64} color="#4b5563" />
            <Text style={styles.emptyResultsTitle}>No results found</Text>
            <Text style={styles.emptyResultsText}>Try searching for something else</Text>
        </View>
    );

    const renderSearchScreen = () => (
        <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
            {/* Search Header */}
            <View style={styles.searchHeader}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => router.back()}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                    <MaterialIcons name="arrow-back" size={24} color="white" />
                </TouchableOpacity>

                <View style={styles.searchInputContainer}>
                    <MaterialIcons name="search" size={20} color="#9ca3af" style={styles.searchIcon} />
                    <TextInput
                        ref={searchInputRef}
                        style={styles.searchInput}
                        placeholder="Search for food, restaurants, categories..."
                        placeholderTextColor="#6b7280"
                        value={searchQuery}
                        onChangeText={handleSearch}
                        onSubmitEditing={handleSearchSubmit}
                        returnKeyType="search"
                        autoCapitalize="none"
                        autoCorrect={false}
                    />
                    {searchQuery.length > 0 && (
                        <TouchableOpacity onPress={handleClearSearch}>
                            <MaterialIcons name="close" size={20} color="#9ca3af" />
                        </TouchableOpacity>
                    )}
                </View>
            </View>

            {!showResults ? (
                /* Search Suggestions */
                <ScrollView style={styles.suggestionsContainer} showsVerticalScrollIndicator={false}>
                    {/* Recent Searches */}
                    {searchHistory.length > 0 && (
                        <View style={styles.section}>
                            <View style={styles.sectionHeader}>
                                <Text style={styles.sectionTitle}>Recent Searches</Text>
                                <TouchableOpacity onPress={handleClearHistory}>
                                    <Text style={styles.clearText}>Clear</Text>
                                </TouchableOpacity>
                            </View>
                            <View style={styles.historyList}>
                                {searchHistory.map(item => (
                                    <TouchableOpacity
                                        key={item.id}
                                        style={styles.historyItem}
                                        onPress={() => handlePopularSearch(item.query)}
                                    >
                                        <MaterialIcons name="history" size={18} color="#9ca3af" />
                                        <Text style={styles.historyText}>{item.query}</Text>
                                        <Text style={styles.historyTime}>{item.timestamp}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>
                    )}

                    {/* Popular Searches */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Popular Searches</Text>
                        <View style={styles.popularSearches}>
                            {popularSearches.map((search, index) => (
                                <TouchableOpacity
                                    key={index}
                                    style={styles.popularSearchChip}
                                    onPress={() => handlePopularSearch(search)}
                                >
                                    <MaterialIcons name="trending-up" size={14} color="#ec7f13" />
                                    <Text style={styles.popularSearchText}>{search}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    {/* Quick Categories */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Browse Categories</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                            {quickCategories.map(category => (
                                <TouchableOpacity
                                    key={category.id}
                                    style={styles.categoryChip}
                                    onPress={() => handleCategorySelect(category.id)}
                                >
                                    <View style={styles.categoryIcon}>
                                        <MaterialIcons name={category.icon as any} size={20} color="#ec7f13" />
                                    </View>
                                    <Text style={styles.categoryLabel}>{category.label}</Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>
                </ScrollView>
            ) : (
                /* Search Results */
                <View style={styles.resultsContainer}>
                    <View style={styles.resultsHeader}>
                        <Text style={styles.resultsTitle}>
                            {isLoading ? 'Searching...' : `${searchResults.length} results found`}
                        </Text>
                        <TouchableOpacity
                            style={styles.filterButton}
                            onPress={() => setActiveMode('filter')}
                        >
                            <MaterialIcons name="filter-list" size={18} color="#ec7f13" />
                            <Text style={styles.filterButtonText}>Filter</Text>
                        </TouchableOpacity>
                    </View>

                    {isLoading ? (
                        <View style={styles.loadingContainer}>
                            <MaterialIcons name="search" size={48} color="#ec7f13" />
                            <Text style={styles.loadingText}>Searching for "{searchQuery}"...</Text>
                        </View>
                    ) : searchResults.length > 0 ? (
                        <FlatList
                            data={searchResults}
                            renderItem={renderSearchItem}
                            keyExtractor={item => item.id}
                            showsVerticalScrollIndicator={false}
                            contentContainerStyle={styles.resultsList}
                            ItemSeparatorComponent={() => <View style={styles.separator} />}
                        />
                    ) : (
                        renderEmptyResults()
                    )}
                </View>
            )}
        </Animated.View>
    );

    const renderFilterModal = () => (
        <Modal visible={modalVisible} transparent animationType="none">
            <SafeAreaView style={styles.modalContainer}>
                <StatusBar barStyle="light-content" backgroundColor="rgba(0, 0, 0, 0.7)" />
                <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onModalClose} />

                <Animated.View style={[styles.modalContent, { transform: [{ translateY: slideAnim }] }]}>
                    <LinearGradient colors={['#221910', '#2a2016']} style={styles.gradientBackground}>
                        <View style={styles.header}>
                            <View style={styles.headerLeft}>
                                <TouchableOpacity onPress={onModalClose}>
                                    <MaterialIcons name="close" size={24} color="white" />
                                </TouchableOpacity>
                                <Text style={styles.headerTitle}>Filters</Text>
                            </View>
                            <View style={styles.headerRight}>
                                {getActiveFilterCount() > 0 && (
                                    <View style={styles.filterCountBadge}>
                                        <Text style={styles.filterCountText}>{getActiveFilterCount()}</Text>
                                    </View>
                                )}
                                <TouchableOpacity onPress={handleReset}>
                                    <Text style={styles.resetText}>Reset</Text>
                                </TouchableOpacity>
                            </View>
                        </View>

                        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                            {/* Filter content from original FilterModal */}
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

                            {/* Add other filter sections here */}
                            {/* ... (rest of filter content) ... */}
                        </ScrollView>

                        <LinearGradient colors={['transparent', 'rgba(34, 25, 16, 0.8)', '#221910']} style={styles.applyButtonContainer}>
                            <TouchableOpacity style={styles.applyButton} onPress={handleApply}>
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

    // ===== RENDER LOGIC =====
    if (searchMode === 'modal') {
        return renderFilterModal();
    }

    if (activeMode === 'filter') {
        // Render inline filter view (for search screen)
        return (
            <SafeAreaView style={styles.container}>
                <StatusBar barStyle="light-content" backgroundColor="#221910" />
                <View style={styles.filterHeader}>
                    <TouchableOpacity onPress={() => setActiveMode('search')}>
                        <MaterialIcons name="arrow-back" size={24} color="white" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Filters</Text>
                    <TouchableOpacity onPress={handleReset}>
                        <Text style={styles.resetText}>Reset</Text>
                    </TouchableOpacity>
                </View>
                {/* Filter content can go here */}
                <TouchableOpacity style={styles.applyButton} onPress={handleApply}>
                    <Text style={styles.applyButtonText}>Apply Filters</Text>
                </TouchableOpacity>
            </SafeAreaView>
        );
    }

    // Default: Search screen
    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#221910" />
            {renderSearchScreen()}
        </SafeAreaView>
    );
}

// ===== STYLES =====
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#221910',
    },
    content: {
        flex: 1,
    },
    // Search Header
    searchHeader: {
        flexDirection: 'row',
        alignItems: 'center',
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
        marginRight: 12,
    },
    searchInputContainer: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#2a2016',
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.05)',
    },
    searchIcon: {
        marginRight: 8,
    },
    searchInput: {
        flex: 1,
        color: 'white',
        fontSize: 16,
        fontWeight: '500',
        paddingVertical: 4,
    },
    // Suggestions
    suggestionsContainer: {
        flex: 1,
        paddingHorizontal: 16,
        paddingTop: 16,
        paddingBottom: 24,
    },
    section: {
        marginBottom: 24,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    sectionTitle: {
        color: 'white',
        fontSize: 18,
        fontWeight: '700',
    },
    clearText: {
        color: '#ec7f13',
        fontSize: 14,
        fontWeight: '600',
    },
    historyList: {
        gap: 8,
    },
    historyItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#2a2016',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.05)',
    },
    historyText: {
        color: 'white',
        fontSize: 14,
        fontWeight: '500',
        flex: 1,
        marginLeft: 12,
    },
    historyTime: {
        color: '#6b7280',
        fontSize: 12,
        fontWeight: '400',
    },
    popularSearches: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    popularSearchChip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: 'rgba(236, 127, 19, 0.1)',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#ec7f13',
    },
    popularSearchText: {
        color: '#ec7f13',
        fontSize: 14,
        fontWeight: '600',
    },
    categoryChip: {
        alignItems: 'center',
        width: 80,
        marginRight: 12,
    },
    categoryIcon: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: 'rgba(236, 127, 19, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    categoryLabel: {
        color: 'white',
        fontSize: 12,
        fontWeight: '500',
        textAlign: 'center',
    },
    // Results
    resultsContainer: {
        flex: 1,
    },
    resultsHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255, 255, 255, 0.05)',
    },
    resultsTitle: {
        color: 'white',
        fontSize: 16,
        fontWeight: '700',
    },
    filterButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: 'rgba(236, 127, 19, 0.1)',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
    },
    filterButtonText: {
        color: '#ec7f13',
        fontSize: 12,
        fontWeight: '600',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 60,
    },
    loadingText: {
        color: '#ec7f13',
        fontSize: 16,
        fontWeight: '600',
        textAlign: 'center',
        marginTop: 16,
    },
    resultsList: {
        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: 120,
    },
    searchItem: {
        flexDirection: 'row',
        backgroundColor: '#2a2016',
        borderRadius: 16,
        padding: 12,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.05)',
        marginBottom: 12,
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
        marginBottom: 4,
    },
    itemName: {
        color: 'white',
        fontSize: 16,
        fontWeight: '700',
        flex: 1,
        marginRight: 8,
    },
    itemPrice: {
        color: '#ec7f13',
        fontSize: 16,
        fontWeight: '700',
    },
    itemRestaurant: {
        color: '#9ca3af',
        fontSize: 12,
        fontWeight: '500',
        marginBottom: 6,
    },
    itemDescription: {
        color: '#b9ab9d',
        fontSize: 12,
        lineHeight: 16,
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
        gap: 6,
    },
    ratingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 2,
    },
    ratingText: {
        color: '#9ca3af',
        fontSize: 11,
        fontWeight: '500',
    },
    infoSeparator: {
        color: '#6b7280',
        fontSize: 11,
    },
    prepTime: {
        color: '#9ca3af',
        fontSize: 11,
        fontWeight: '500',
    },
    categoryText: {
        color: '#ec7f13',
        fontSize: 11,
        fontWeight: '600',
    },
    itemTags: {
        flexDirection: 'row',
        gap: 4,
    },
    tag: {
        backgroundColor: 'rgba(236, 127, 19, 0.1)',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
    },
    tagText: {
        color: '#ec7f13',
        fontSize: 10,
        fontWeight: '600',
    },
    separator: {
        height: 12,
    },
    emptyResults: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 60,
    },
    emptyResultsTitle: {
        color: 'white',
        fontSize: 20,
        fontWeight: '700',
        marginTop: 24,
        marginBottom: 8,
    },
    emptyResultsText: {
        color: '#9ca3af',
        fontSize: 16,
        textAlign: 'center',
        paddingHorizontal: 32,
    },
    // Modal Styles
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
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 120,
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
    // Filter Header
    filterHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255, 255, 255, 0.05)',
        backgroundColor: '#221910',
    },
});