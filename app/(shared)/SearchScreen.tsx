import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    StatusBar,
    TextInput,
    TouchableOpacity,
    ScrollView,
    FlatList,
    Image,
    Animated,
    Dimensions,
    Keyboard,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Mock data for search results
const restaurantItems = [
    {
        id: '1',
        name: 'Spicy Miso Ramen',
        description: 'Rich miso broth with spicy chili oil, chashu pork, bamboo shoots',
        price: 14.50,
        rating: 4.8,
        prepTime: '15 min',
        category: 'Ramen',
        restaurant: 'MegLab Ramen House',
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDcyA0X5UY--bHcq3QxgKuw5z3RSUHwuNEgkgdSlpxZ_2FcK-9I5FZ3iUzzE9tvPSEVkj5Vuez-UdFIwQLcntMcVO903B_aUZ1-36sMxxidHWw8gLd0mf-3SfUrG6Yj3lHVAYQkueYJmirBy2H9rWV__3CDcGJwQW_mD5Si-feJWFf0n1eGoNG-MsRl1eSlLXrE9OeAPKdmYHckqguL_trZor8t48sOO_gNSbC7vUOfA4NXIO1uW_-bW6NpcHjWoAM71288XYOUbr2r',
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
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCTnwxoKOjwtZeawHHWKFzEZwmML3Oop8z-VGug3hDNTiexHpFAOjEMrEKUCRcjMrmZUVb3WYHsyxf8f0r2GCUcyrty5EvU_bH3IBExBTlFYjjy0-V_Ey8vBqZIZV0fZoRcs6iJTtHGvFigcYp7Cj-592sXaMm7pnM28bWXuuvA8ixc9qqJPxxEcBEByeD26R8G4_4FWqaEJeWf6WzAKBd9cTUucPzndVyF5fDJqFXcLA4GYdE1t5eToELWHxQVT31nlOPX3aVKHdGs',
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
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDlWlID9xpgoz_nNknqAAVZbhWuJmYB3Cb8h4W_6mdcd2g0HJHOqGB3WiWYjVxfrXaRWAjUA3QuQQx9KQ9jxp3JLaz-_pJUHnZjI2cA1XJy0wvVuxKKkZT7PhjiDBMTWyhLd6gTFsBPpgmEjYChu1Pj9DBAhUuRKgJjs0lXQI7uGOKj58ect3z7rl1Mvzidm2QKmIJvqB17O1_gStOy0ufxNFqSaloEhdnA6LHmFL8DNkbCQnCVNNkk2-gzJOSyZgro6Dsvj35TjjjI',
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
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDL9ihvAH9HxtW3dWanbkUwljDn1WMpv9FR9aMqnEN6vsWCdfSWsE7U7eizQ1n8CS-UNEK5JxjgMGB9gm3zAco-3FRCu6bTJA5JwC-l-vCpMygLshfJnNGUrpNZ98hwXL2Oj8jeDCZ2Q1AD49JNityTTerNhmanyrZNL6LPYnGsvZWqVA7RHS_7K6bAWnDpK_KxMK4k1CFVr_3L9hJY9tqNYVAA9RFmF6bn4qIeAGSH3bBcrsvyvRr4K2gl1moS_DixocIAyCcPbES_',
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
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAJPbt-H4w-lYav_folpAu-4luYXGAlRzSnvf_d0xFyaYBNBvvTMsJtTo-ketOyJg55OJ-NaLWXfsbNHrf7qFPX3EaPc8rjUQ9UGWDhpTxA0g4zeP3phdarkGaHs_3HGtOT5mnYZ4ZRVsnN2Eb7fKwSrsY3zQpL2N8MyPw4CuzA74uuj2OL_qJkXfGsrOr-OHjV0XJnF-u_WxRP4P9sh6L4t1aR_CwK8cxVmLHCIE0wOmwMklvuDhwIbjmlCBYEhDxKw1lXsvpDEJhv',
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
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDJ9Z4Q3Yj9Q0kFvR9K8f5q1W3sQY2G8L7vP5q9Z0K1X7Y2W8L9M0N3B4V6C5X8A1S2D3F4G5H6J7K8L9M0N1B2V3C4X5Z6A7S8D9F0G1H2J3K4L5M6',
        tags: ['dessert', 'chocolate'],
    },
];

// Popular searches
const popularSearches = [
    'Burger',
    'Pizza',
    'Sushi',
    'Ramen',
    'Pasta',
    'Salad',
    'Ice Cream',
    'Coffee',
    'Chicken',
    'Vegetarian',
];

// Categories for quick search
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

interface SearchHistoryItem {
    id: string;
    query: string;
    timestamp: string;
}

export default function SearchScreen() {
    const router = useRouter();
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState(restaurantItems);
    const [searchHistory, setSearchHistory] = useState<SearchHistoryItem[]>([
        { id: '1', query: 'Ramen', timestamp: '2 hours ago' },
        { id: '2', query: 'Burger', timestamp: 'Yesterday' },
        { id: '3', query: 'Pizza', timestamp: '2 days ago' },
        { id: '4', query: 'Sushi', timestamp: '1 week ago' },
    ]);
    const [showResults, setShowResults] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [isLoading, setIsLoading] = useState(false);

    const searchInputRef = useRef<TextInput>(null);
    const fadeAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        // Focus search input on mount
        const timer = setTimeout(() => {
            searchInputRef.current?.focus();
        }, 100);

        // Fade in animation
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
        }).start();

        return () => clearTimeout(timer);
    }, []);

    const handleSearch = (text: string) => {
        setSearchQuery(text);

        if (text.trim() === '') {
            setSearchResults(restaurantItems);
            setShowResults(false);
            return;
        }

        setIsLoading(true);
        setShowResults(true);

        // Simulate API delay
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
            // Add to search history
            const newSearch: SearchHistoryItem = {
                id: Date.now().toString(),
                query: searchQuery,
                timestamp: 'Just now',
            };

            // Remove duplicates and keep only last 5 searches
            const updatedHistory = [
                newSearch,
                ...searchHistory.filter(item => item.query.toLowerCase() !== searchQuery.toLowerCase())
            ].slice(0, 5);

            setSearchHistory(updatedHistory);

            // Perform search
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

    const handleItemPress = (item: any) => {
        console.log('Item pressed:', item.name);
        // Navigate to food detail screen
        // router.push(`/(user)/FoodDetailScreen?id=${item.id}`);
    };

    const handleBack = () => {
        router.back();
    };

    const renderSearchItem = ({ item }: { item: any }) => (
        <TouchableOpacity
            style={styles.searchItem}
            onPress={() => handleItemPress(item)}
            activeOpacity={0.9}
        >
            <Image
                source={{ uri: item.image }}
                style={styles.itemImage}
                resizeMode="cover"
            />

            <View style={styles.itemDetails}>
                <View style={styles.itemHeader}>
                    <Text style={styles.itemName} numberOfLines={1}>
                        {item.name}
                    </Text>
                    <Text style={styles.itemPrice}>${item.price.toFixed(2)}</Text>
                </View>

                <Text style={styles.itemRestaurant} numberOfLines={1}>
                    {item.restaurant}
                </Text>

                <Text style={styles.itemDescription} numberOfLines={2}>
                    {item.description}
                </Text>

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
            <Text style={styles.emptyResultsText}>
                Try searching for something else
            </Text>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#221910" />

            <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
                {/* Search Header */}
                <View style={styles.searchHeader}>
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={handleBack}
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
                    <ScrollView
                        style={styles.suggestionsContainer}
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={styles.suggestionsContent}
                    >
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
                            <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                contentContainerStyle={styles.categoriesList}
                            >
                                {quickCategories.map(category => (
                                    <TouchableOpacity
                                        key={category.id}
                                        style={styles.categoryChip}
                                        onPress={() => handleCategorySelect(category.id)}
                                    >
                                        <View style={styles.categoryIcon}>
                                            <MaterialIcons
                                                name={category.icon as any}
                                                size={20}
                                                color="#ec7f13"
                                            />
                                        </View>
                                        <Text style={styles.categoryLabel}>{category.label}</Text>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>
                        </View>

                        {/* Trending Items */}
                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>Trending Now</Text>
                            <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                contentContainerStyle={styles.trendingList}
                            >
                                {restaurantItems.slice(0, 3).map(item => (
                                    <TouchableOpacity
                                        key={item.id}
                                        style={styles.trendingItem}
                                        onPress={() => handleItemPress(item)}
                                    >
                                        <Image
                                            source={{ uri: item.image }}
                                            style={styles.trendingImage}
                                            resizeMode="cover"
                                        />
                                        <View style={styles.trendingContent}>
                                            <Text style={styles.trendingName} numberOfLines={1}>
                                                {item.name}
                                            </Text>
                                            <Text style={styles.trendingRestaurant} numberOfLines={1}>
                                                {item.restaurant}
                                            </Text>
                                            <View style={styles.trendingPrice}>
                                                <Text style={styles.trendingPriceText}>
                                                    ${item.price.toFixed(2)}
                                                </Text>
                                                <View style={styles.trendingRating}>
                                                    <MaterialIcons name="star" size={12} color="#fbbf24" />
                                                    <Text style={styles.trendingRatingText}>{item.rating}</Text>
                                                </View>
                                            </View>
                                        </View>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>
                        </View>
                    </ScrollView>
                ) : (
                    /* Search Results */
                    <View style={styles.resultsContainer}>
                        {/* Results Header */}
                        <View style={styles.resultsHeader}>
                            <Text style={styles.resultsTitle}>
                                {isLoading ? 'Searching...' : `${searchResults.length} results found`}
                            </Text>
                            <View style={styles.resultsFilters}>
                                <TouchableOpacity style={styles.filterButton}>
                                    <MaterialIcons name="filter-list" size={18} color="#ec7f13" />
                                    <Text style={styles.filterButtonText}>Filter</Text>
                                </TouchableOpacity>
                                <TouchableOpacity style={styles.sortButton}>
                                    <MaterialIcons name="sort" size={18} color="#ec7f13" />
                                    <Text style={styles.sortButtonText}>Sort</Text>
                                </TouchableOpacity>
                            </View>
                        </View>

                        {/* Results List */}
                        {isLoading ? (
                            <View style={styles.loadingContainer}>
                                <MaterialIcons name="search" size={48} color="#ec7f13" style={styles.loadingIcon} />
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

            {/* Search Tips */}
            {showResults && !isLoading && searchResults.length > 0 && (
                <LinearGradient
                    colors={['transparent', 'rgba(34, 25, 16, 0.8)', '#221910']}
                    style={styles.tipsContainer}
                >
                    <Text style={styles.tipsText}>
                        💡 Tip: Use specific keywords like "spicy ramen" or "vegetarian pizza"
                    </Text>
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
    content: {
        flex: 1,
    },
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
    suggestionsContainer: {
        flex: 1,
    },
    suggestionsContent: {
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
    categoriesList: {
        gap: 12,
    },
    categoryChip: {
        alignItems: 'center',
        width: 80,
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
    trendingList: {
        gap: 12,
    },
    trendingItem: {
        width: 200,
        backgroundColor: '#2a2016',
        borderRadius: 16,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.05)',
    },
    trendingImage: {
        width: '100%',
        height: 120,
    },
    trendingContent: {
        padding: 12,
    },
    trendingName: {
        color: 'white',
        fontSize: 14,
        fontWeight: '700',
        marginBottom: 2,
    },
    trendingRestaurant: {
        color: '#9ca3af',
        fontSize: 12,
        fontWeight: '400',
        marginBottom: 8,
    },
    trendingPrice: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    trendingPriceText: {
        color: '#ec7f13',
        fontSize: 14,
        fontWeight: '700',
    },
    trendingRating: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    trendingRatingText: {
        color: '#fbbf24',
        fontSize: 12,
        fontWeight: '600',
    },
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
    resultsFilters: {
        flexDirection: 'row',
        gap: 12,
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
    sortButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: 'rgba(236, 127, 19, 0.1)',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
    },
    sortButtonText: {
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
    loadingIcon: {
        marginBottom: 16,
    },
    loadingText: {
        color: '#ec7f13',
        fontSize: 16,
        fontWeight: '600',
        textAlign: 'center',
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
    tipsContainer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        paddingHorizontal: 16,
        paddingBottom: 24,
        paddingTop: 12,
    },
    tipsText: {
        color: '#9ca3af',
        fontSize: 12,
        fontWeight: '500',
        textAlign: 'center',
    },
});