import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    SafeAreaView,
    Image,
    TextInput,
    Switch,
    Dimensions,
    Alert,
    ActivityIndicator,
    RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { getAuth } from 'firebase/auth';
import {
    collection,
    getDocs,
    query,
    where,
    orderBy,
    deleteDoc,
    doc,
    updateDoc,
} from 'firebase/firestore';
import { db } from '../../src/config/firebase';
import { FirestoreServices } from '../../src/services/validatedFirestoreService';

const { width } = Dimensions.get('window');

interface MenuItem {
    id: string;
    name: string;
    description: string;
    price: number;
    image: string;
    available: boolean;
    category: string;
    featured?: boolean;
    tags?: string[];
    createdAt?: any;
    updatedAt?: any;
}

export default function MenuManagement() {
    const router = useRouter();
    const auth = getAuth();

    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [isAdmin, setIsAdmin] = useState(false);
    const [categories, setCategories] = useState<string[]>(['All', 'Starters', 'Mains', 'Desserts', 'Drinks']);

    // Check if user is admin
    useEffect(() => {
        checkAdminStatus();
    }, []);

    // Load menu items
    useEffect(() => {
        if (isAdmin) {
            loadMenuItems();
            loadCategories();
        }
    }, [isAdmin]);
    // Add this function right after your checkAdminStatus function

    const loadCategories = async () => {
        try {
            // Get unique categories from menu items
            const uniqueCategories = new Set<string>(['All']);

            // Add categories from existing menu items
            menuItems.forEach(item => {
                if (item.category) {
                    uniqueCategories.add(item.category);
                }
            });

            // Also try to load from Firestore categories collection
            try {
                const categoriesSnapshot = await getDocs(collection(db, 'categories'));
                categoriesSnapshot.forEach((doc) => {
                    const categoryData = doc.data();
                    if (categoryData.name) {
                        uniqueCategories.add(categoryData.name);
                    }
                });
            } catch (error) {
                console.log('Categories collection not found or empty, using menu items data');
            }

            setCategories(Array.from(uniqueCategories));
        } catch (error) {
            console.error('Error loading categories:', error);
            // Use default categories as fallback
            setCategories(['All', 'Traditional', 'Starters', 'Mains', 'Desserts', 'Drinks']);
        }
    };
    // In MenuManagement.tsx, update checkAdminStatus function:

    const checkAdminStatus = async () => {
        const user = auth.currentUser;
        if (user) {
            try {
                // First try to get custom claims
                const idTokenResult = await user.getIdTokenResult(true); // Force refresh

                console.log('Custom claims from token:', idTokenResult.claims);

                // Check for admin claim
                const hasAdminClaim = !!idTokenResult.claims.admin;

                if (hasAdminClaim) {
                    setIsAdmin(true);
                    return;
                }

                // If no custom claim, check Firestore user document
                const { doc, getDoc } = await import('firebase/firestore');
                const { db } = await import('../../src/config/firebase');

                const userDoc = await getDoc(doc(db, 'users', user.uid));

                if (userDoc.exists()) {
                    const userData = userDoc.data();
                    const isAdminInFirestore = userData.role === 'admin' || userData.isAdmin === true;

                    if (isAdminInFirestore) {
                        console.log('Admin status from Firestore:', isAdminInFirestore);
                        setIsAdmin(true);
                        return;
                    }
                }

                // If neither, check if email matches admin list
                const adminEmails = ['testuser1@gmail.com', 'admin@meglab.com'];
                const isEmailAdmin = adminEmails.includes(user.email || '');

                console.log('Admin by email:', isEmailAdmin);
                setIsAdmin(isEmailAdmin);

            } catch (error) {
                console.error('Error checking admin status:', error);
                setIsAdmin(false);
            }
        } else {
            setIsAdmin(false);
        }
    };

    const loadMenuItems = async () => {
        try {
            setLoading(true);

            // Use the validated service
            const items = await FirestoreServices.menuItems.getAll([
                orderBy('createdAt', 'desc')
            ]);

            // Convert to MenuItem type
            const convertedItems: MenuItem[] = items.map(item => ({
                id: item.id || '',
                name: item.name || '',
                description: item.description || '',
                price: item.price || 0,
                image: item.image || 'https://via.placeholder.com/150',
                available: item.available !== undefined ? item.available : true,
                category: item.category || 'Uncategorized',
                featured: item.featured || false,
                tags: item.tags || [],
                createdAt: item.createdAt,
                updatedAt: item.updatedAt,
            }));

            setMenuItems(convertedItems);
        } catch (error) {
            console.error('Error loading menu items:', error);
            Alert.alert('Error', 'Failed to load menu items');

            // Fallback to direct Firestore query
            try {
                const menuItemsQuery = query(
                    collection(db, 'menuItems'),
                    orderBy('createdAt', 'desc')
                );

                const querySnapshot = await getDocs(menuItemsQuery);
                const items: MenuItem[] = [];

                querySnapshot.forEach((doc) => {
                    const data = doc.data();
                    items.push({
                        id: doc.id,
                        name: data.name || '',
                        description: data.description || '',
                        price: data.price || 0,
                        image: data.image || 'https://via.placeholder.com/150',
                        available: data.available !== undefined ? data.available : true,
                        category: data.category || 'Uncategorized',
                        featured: data.featured || false,
                        tags: data.tags || [],
                        createdAt: data.createdAt,
                        updatedAt: data.updatedAt,
                    });
                });

                setMenuItems(items);
            } catch (fallbackError) {
                console.error('Fallback loading also failed:', fallbackError);
            }
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const handleToggleAvailability = async (id: string, currentStatus: boolean) => {
        if (!isAdmin) {
            Alert.alert('Access Denied', 'Only admins can update menu items');
            return;
        }

        try {
            await FirestoreServices.menuItems.update(id, {
                available: !currentStatus,
            });

            // Update local state
            setMenuItems(prev => prev.map(item =>
                item.id === id ? { ...item, available: !currentStatus } : item
            ));
        } catch (error) {
            console.error('Error updating availability:', error);
            Alert.alert('Error', 'Failed to update item availability');

            // Fallback to direct Firestore update
            try {
                const menuItemRef = doc(db, 'menuItems', id);
                await updateDoc(menuItemRef, {
                    available: !currentStatus,
                    updatedAt: new Date().toISOString(),
                });

                // Update local state
                setMenuItems(prev => prev.map(item =>
                    item.id === id ? { ...item, available: !currentStatus } : item
                ));
            } catch (fallbackError) {
                console.error('Fallback update also failed:', fallbackError);
            }
        }
    };

    const handleEditItem = (id: string) => {
        Alert.alert(
            'Edit Item',
            'What would you like to do?',
            [
                {
                    text: 'Edit',
                    onPress: () => router.push({
                        pathname: '/(admin)/AddMenuItem',
                        params: { id }
                    } as any)
                },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: () => handleDeleteItem(id)
                },
                { text: 'Cancel', style: 'cancel' }
            ]
        );
    };

    const handleDeleteItem = async (id: string) => {
        if (!isAdmin) {
            Alert.alert('Access Denied', 'Only admins can delete menu items');
            return;
        }

        Alert.alert(
            'Delete Item',
            'Are you sure you want to delete this item?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await FirestoreServices.menuItems.delete(id);
                            setMenuItems(prev => prev.filter(item => item.id !== id));
                            Alert.alert('Success', 'Menu item deleted successfully');
                        } catch (error) {
                            console.error('Error deleting item:', error);
                            Alert.alert('Error', 'Failed to delete menu item');

                            // Fallback to direct Firestore delete
                            try {
                                await deleteDoc(doc(db, 'menuItems', id));
                                setMenuItems(prev => prev.filter(item => item.id !== id));
                                Alert.alert('Success', 'Menu item deleted successfully');
                            } catch (fallbackError) {
                                console.error('Fallback delete also failed:', fallbackError);
                            }
                        }
                    }
                }
            ]
        );
    };

    const onRefresh = async () => {
        setRefreshing(true);
        await loadMenuItems();
    };

    const filteredItems = menuItems.filter(item => {
        const matchesSearch = searchQuery === '' ||
            item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.description.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    const renderMenuItem = (item: MenuItem) => (
        <TouchableOpacity
            key={item.id}
            style={[styles.menuItem, { opacity: item.available ? 1 : 0.7 }]}
            onPress={() => router.push({
                pathname: '/(admin)/AddMenuItem',
                params: { id: item.id }
            } as any)}
        >
            <Image
                source={{ uri: item.image || 'https://via.placeholder.com/150' }}
                style={styles.menuItemImage}
                defaultSource={{ uri: 'https://via.placeholder.com/150' }}
            />
            <View style={styles.menuItemContent}>
                <View style={styles.menuItemHeader}>
                    <View style={styles.menuItemTitleContainer}>
                        <Text style={styles.menuItemName} numberOfLines={1}>{item.name}</Text>
                        {item.featured && (
                            <View style={styles.featuredBadge}>
                                <MaterialIcons name="star" size={12} color="#FFD700" />
                                <Text style={styles.featuredText}>Featured</Text>
                            </View>
                        )}
                    </View>
                    {isAdmin && (
                        <TouchableOpacity
                            style={styles.menuItemActions}
                            onPress={(e) => {
                                e.stopPropagation();
                                handleEditItem(item.id);
                            }}
                        >
                            <MaterialIcons name="more-vert" size={20} color="#b9ab9d" />
                        </TouchableOpacity>
                    )}
                </View>
                <Text style={styles.menuItemDescription} numberOfLines={2}>
                    {item.description}
                </Text>
                <View style={styles.menuItemFooter}>
                    <Text style={styles.menuItemPrice}>R {item.price.toFixed(2)}</Text>
                    {isAdmin ? (
                        <Switch
                            value={item.available}
                            onValueChange={() => handleToggleAvailability(item.id, item.available)}
                            trackColor={{ false: '#54473b', true: '#ec7f13' }}
                            thumbColor="#ffffff"
                        />
                    ) : (
                        <Text style={[
                            styles.availabilityText,
                            { color: item.available ? '#10b981' : '#ef4444' }
                        ]}>
                            {item.available ? 'Available' : 'Out of Stock'}
                        </Text>
                    )}
                </View>
                {item.tags && item.tags.length > 0 && (
                    <View style={styles.tagsContainer}>
                        {item.tags.slice(0, 2).map((tag, index) => (
                            <View key={index} style={styles.tag}>
                                <Text style={styles.tagText}>{tag}</Text>
                            </View>
                        ))}
                        {item.tags.length > 2 && (
                            <Text style={styles.moreTags}>+{item.tags.length - 2} more</Text>
                        )}
                    </View>
                )}
            </View>
        </TouchableOpacity>
    );

    if (!isAdmin) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.accessDeniedContainer}>
                    <MaterialIcons name="admin-panel-settings" size={64} color="#ec7f13" />
                    <Text style={styles.accessDeniedTitle}>Admin Access Required</Text>
                    <Text style={styles.accessDeniedText}>
                        You need administrator privileges to access menu management.
                    </Text>
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() => router.back()}
                    >
                        <Text style={styles.backButtonText}>Go Back</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Menu Management</Text>
                <TouchableOpacity
                    style={styles.filterButton}
                    onPress={() => Alert.alert('Filter', 'Filter options will be added soon')}
                >
                    <MaterialIcons name="filter-list" size={24} color="white" />
                </TouchableOpacity>
            </View>

            <ScrollView
                showsVerticalScrollIndicator={false}
                style={styles.scrollView}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        colors={['#ec7f13']}
                        tintColor="#ec7f13"
                    />
                }
            >
                {/* Search Bar */}
                <View style={styles.searchContainer}>
                    <View style={styles.searchInputContainer}>
                        <MaterialIcons name="search" size={20} color="#b9ab9d" style={styles.searchIcon} />
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Search for a dish..."
                            placeholderTextColor="#b9ab9d"
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                        />
                        {searchQuery.length > 0 && (
                            <TouchableOpacity onPress={() => setSearchQuery('')}>
                                <MaterialIcons name="close" size={20} color="#b9ab9d" />
                            </TouchableOpacity>
                        )}
                    </View>
                </View>

                {/* Category Chips */}
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={styles.categoriesScroll}
                    contentContainerStyle={styles.categoriesContainer}
                >
                    {categories.map((category) => (
                        <TouchableOpacity
                            key={category}
                            style={[
                                styles.categoryChip,
                                selectedCategory === category && styles.categoryChipActive
                            ]}
                            onPress={() => setSelectedCategory(category)}
                        >
                            <Text style={[
                                styles.categoryText,
                                selectedCategory === category && styles.categoryTextActive
                            ]}>
                                {category}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>

                {/* Loading State */}
                {loading ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color="#ec7f13" />
                        <Text style={styles.loadingText}>Loading menu items...</Text>
                    </View>
                ) : filteredItems.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <MaterialIcons name="restaurant-menu" size={64} color="#b9ab9d" />
                        <Text style={styles.emptyText}>
                            {searchQuery || selectedCategory !== 'All' ? 'No items found' : 'No menu items yet'}
                        </Text>
                        <Text style={styles.emptySubtext}>
                            {searchQuery || selectedCategory !== 'All'
                                ? 'Try a different search or category'
                                : 'Add your first menu item to get started'}
                        </Text>
                    </View>
                ) : (
                    <>
                        {/* Menu Items List */}
                        <View style={styles.menuItemsContainer}>
                            {filteredItems.map(renderMenuItem)}
                        </View>

                        {/* Results Count */}
                        <Text style={styles.resultsCount}>
                            Showing {filteredItems.length} of {menuItems.length} items
                        </Text>
                    </>
                )}
            </ScrollView>

            {/* Add Button - Only show for admins */}
            {isAdmin && (
                <TouchableOpacity
                    style={styles.addButton}
                    onPress={() => router.push('/(admin)/AddMenuItem' as any)}
                >
                    <MaterialIcons name="add" size={24} color="white" />
                    <Text style={styles.addButtonText}>Add New Item</Text>
                </TouchableOpacity>
            )}
        </SafeAreaView>
    );
}

// ... keep the styles object exactly as it was ...
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#221910',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 60,
        paddingBottom: 20,
        backgroundColor: '#221910',
    },
    headerTitle: {
        color: 'white',
        fontSize: 20,
        fontWeight: '700',
    },
    filterButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#2A221B',
        justifyContent: 'center',
        alignItems: 'center',
    },
    scrollView: {
        flex: 1,
        paddingHorizontal: 20,
    },
    searchContainer: {
        marginBottom: 16,
    },
    searchInputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#2A221B',
        borderRadius: 12,
        paddingHorizontal: 16,
        height: 48,
    },
    searchIcon: {
        marginRight: 12,
    },
    searchInput: {
        flex: 1,
        color: 'white',
        fontSize: 16,
    },
    categoriesScroll: {
        marginHorizontal: -20,
        paddingHorizontal: 20,
        marginBottom: 20,
    },
    categoriesContainer: {
        flexDirection: 'row',
        gap: 12,
    },
    categoryChip: {
        backgroundColor: '#2A221B',
        paddingHorizontal: 20,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#54473b',
    },
    categoryChipActive: {
        backgroundColor: '#ec7f13',
        borderColor: '#ec7f13',
    },
    categoryText: {
        color: '#b9ab9d',
        fontSize: 14,
        fontWeight: '500',
    },
    categoryTextActive: {
        color: 'white',
        fontWeight: '700',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 100,
    },
    loadingText: {
        color: '#b9ab9d',
        fontSize: 16,
        marginTop: 16,
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 100,
    },
    emptyText: {
        color: 'white',
        fontSize: 18,
        fontWeight: '700',
        marginTop: 16,
    },
    emptySubtext: {
        color: '#b9ab9d',
        fontSize: 14,
        marginTop: 4,
        textAlign: 'center',
    },
    menuItemsContainer: {
        gap: 16,
        marginBottom: 20,
    },
    menuItem: {
        flexDirection: 'row',
        backgroundColor: '#2A221B',
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.05)',
    },
    menuItemImage: {
        width: 80,
        height: 80,
        borderRadius: 12,
        marginRight: 16,
        backgroundColor: '#393028',
    },
    menuItemContent: {
        flex: 1,
        justifyContent: 'space-between',
    },
    menuItemHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 8,
    },
    menuItemTitleContainer: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    menuItemName: {
        color: 'white',
        fontSize: 16,
        fontWeight: '700',
        flex: 1,
    },
    featuredBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 215, 0, 0.1)',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 4,
        gap: 4,
    },
    featuredText: {
        color: '#FFD700',
        fontSize: 10,
        fontWeight: '600',
    },
    menuItemActions: {
        padding: 4,
    },
    menuItemDescription: {
        color: '#b9ab9d',
        fontSize: 12,
        marginBottom: 12,
        lineHeight: 16,
    },
    menuItemFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    menuItemPrice: {
        color: '#ec7f13',
        fontSize: 16,
        fontWeight: '700',
    },
    availabilityText: {
        fontSize: 12,
        fontWeight: '600',
    },
    tagsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 6,
        marginTop: 8,
    },
    tag: {
        backgroundColor: 'rgba(236, 127, 19, 0.1)',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
    },
    tagText: {
        color: '#ec7f13',
        fontSize: 10,
        fontWeight: '500',
    },
    moreTags: {
        color: '#b9ab9d',
        fontSize: 10,
        alignSelf: 'center',
    },
    resultsCount: {
        color: '#b9ab9d',
        fontSize: 12,
        textAlign: 'center',
        marginBottom: 100,
    },
    addButton: {
        position: 'absolute',
        bottom: 30,
        left: 20,
        right: 20,
        backgroundColor: '#ec7f13',
        borderRadius: 12,
        paddingVertical: 16,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
        shadowColor: '#ec7f13',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.2,
        shadowRadius: 16,
        elevation: 8,
    },
    addButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '700',
    },
    accessDeniedContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    accessDeniedTitle: {
        color: 'white',
        fontSize: 24,
        fontWeight: 'bold',
        marginTop: 20,
    },
    accessDeniedText: {
        color: '#b9ab9d',
        fontSize: 16,
        textAlign: 'center',
        marginTop: 10,
        marginBottom: 30,
    },
    backButton: {
        backgroundColor: '#2A221B',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 12,
    },
    backButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
    },
});