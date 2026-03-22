import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    SafeAreaView,
    TextInput,
    Image,
    Switch,
    Alert,
    ActivityIndicator,
    Platform,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { COLORS } from '@/validation/color';
import { useAuthContext } from '@/context/AuthContext';
import { ServiceFactory } from '@/services/ServiceFactory';
import { MenuItem } from '@/types/menu';

// Dietary Tags Component
interface DietaryTag {
    id: string;
    label: string;
    icon: string;
    selected: boolean;
}

// Categories
const CATEGORIES = ['Main Course', 'Appetizer', 'Dessert', 'Drinks', 'Traditional'];

// Type for creating/updating menu items (excluding auto-generated fields)
type MenuItemInput = Partial<Omit<MenuItem, 'id' | 'createdAt' | 'updatedAt'>>;

export default function MenuManagementScreen() {
    const router = useRouter();
    const params = useLocalSearchParams();
    const itemId = params.id as string;
    const { user } = useAuthContext();

    // States
    const [mode, setMode] = useState<'list' | 'add' | 'edit'>('list');
    const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');

    // Form States
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: '',
        category: 'Main Course',
        available: true,
        featured: false,
        image: '',
    });

    const [dietaryTags, setDietaryTags] = useState<DietaryTag[]>([
        { id: '1', label: 'Spicy', icon: 'local-fire-department', selected: false },
        { id: '2', label: 'Vegan', icon: 'eco', selected: false },
        { id: '3', label: 'Gluten-Free', icon: 'grain', selected: false },
    ]);

    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const [descriptionLength, setDescriptionLength] = useState(0);

    // Load menu items
    const loadMenuItems = useCallback(async () => {
        try {
            setLoading(true);
            const menuService = ServiceFactory.getMenuService();
            const items = await menuService.getAll();
            setMenuItems(items);
        } catch (error) {
            console.error('Error loading menu items:', error);
            Alert.alert('Error', 'Failed to load menu items');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (mode === 'list') {
            loadMenuItems();
        }
    }, [mode, loadMenuItems]);

    // Handle edit mode
    useEffect(() => {
        if (itemId && mode === 'edit') {
            loadMenuItemForEdit(itemId);
        }
    }, [itemId, mode]);

    const loadMenuItemForEdit = async (id: string) => {
        try {
            setLoading(true);
            const menuService = ServiceFactory.getMenuService();
            const item = await menuService.get(id);

            if (item) {
                setFormData({
                    name: item.name || '',
                    description: item.description || '',
                    price: item.price?.toString() || '',
                    category: item.category || 'Main Course',
                    available: item.available !== undefined ? item.available : true,
                    featured: item.featured || false,
                    image: item.image || '',
                });

                setSelectedImage(item.image || null);
                setDescriptionLength(item.description?.length || 0);

                if (item.tags) {
                    setDietaryTags(prev => prev.map(tag => ({
                        ...tag,
                        selected: item.tags?.some((t: string) =>
                            t.toLowerCase() === tag.label.toLowerCase()
                        ) || false
                    })));
                }
            }
        } catch (error) {
            console.error('Error loading menu item:', error);
            Alert.alert('Error', 'Failed to load menu item');
        } finally {
            setLoading(false);
        }
    };

    // Image Picker
    const pickImage = async () => {
        const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (!permissionResult.granted) {
            Alert.alert('Permission Required', 'Please allow access to your photo library.');
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
        });

        if (!result.canceled && result.assets[0]) {
            setSelectedImage(result.assets[0].uri);
        }
    };

    // Helper function to create item data
    const createItemData = (): MenuItemInput => {
        const price = parseFloat(formData.price);

        return {
            name: formData.name.trim(),
            description: formData.description.trim(),
            price,
            image: selectedImage || formData.image || '',
            imageUrl: selectedImage || formData.image || '',
            category: formData.category,
            available: formData.available,
            featured: formData.featured,
            tags: dietaryTags
                .filter(tag => tag.selected)
                .map(tag => tag.label.toLowerCase()),
            // Only include these fields if they're required for new items
            ...(mode === 'add' ? {
                ingredients: [],
                allergens: [],
                preparationTime: 15,
                popularity: 0,
                rating: 0,
                ratingCount: 0,
                orderCount: 0,
                customizable: false,
            } : {}),
        };
    };

    // Save Menu Item
    const handleSaveMenuItem = async () => {
        if (!user || user.role !== 'admin') {
            Alert.alert('Access Denied', 'Admin privileges required');
            return;
        }

        if (!formData.name.trim() || !formData.price) {
            Alert.alert('Missing Information', 'Please fill in all required fields');
            return;
        }

        const price = parseFloat(formData.price);
        if (isNaN(price) || price <= 0) {
            Alert.alert('Invalid Price', 'Please enter a valid price');
            return;
        }

        try {
            setLoading(true);
            const menuService = ServiceFactory.getMenuService();

            const itemData = createItemData();

            if (mode === 'edit' && itemId) {
                await menuService.update(itemId, itemData as any); // Cast to any to bypass type issues
                Alert.alert('Success', 'Menu item updated!');
            } else {
                // For create, ensure all required fields are present
                const createData = {
                    ...itemData,
                    ingredients: [],
                    allergens: [],
                    preparationTime: 15,
                    popularity: 0,
                    rating: 0,
                    ratingCount: 0,
                    orderCount: 0,
                    customizable: false,
                };
                await menuService.create(createData as any); // Cast to any to bypass type issues
                Alert.alert('Success', 'Menu item added!');
            }

            // Reset and go back to list
            resetForm();
            setMode('list');
            loadMenuItems();

        } catch (error) {
            console.error('Error saving menu item:', error);
            Alert.alert('Error', 'Failed to save menu item');
        } finally {
            setLoading(false);
        }
    };

    // Delete Menu Item
    const handleDeleteMenuItem = async (id: string) => {
        Alert.alert(
            'Delete Item',
            'Are you sure you want to delete this menu item?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            const menuService = ServiceFactory.getMenuService();
                            await menuService.delete(id);
                            Alert.alert('Success', 'Menu item deleted');
                            loadMenuItems();
                        } catch (error) {
                            console.error('Error deleting menu item:', error);
                            Alert.alert('Error', 'Failed to delete menu item');
                        }
                    }
                }
            ]
        );
    };

    // Toggle availability
    const handleToggleAvailability = async (id: string, currentStatus: boolean) => {
        try {
            const menuService = ServiceFactory.getMenuService();
            await menuService.update(id, { available: !currentStatus } as any);

            // Update local state
            setMenuItems(prev => prev.map(item =>
                item.id === id ? { ...item, available: !currentStatus } : item
            ));
        } catch (error) {
            console.error('Error updating availability:', error);
            Alert.alert('Error', 'Failed to update availability');
        }
    };

    // Reset form
    const resetForm = () => {
        setFormData({
            name: '',
            description: '',
            price: '',
            category: 'Main Course',
            available: true,
            featured: false,
            image: '',
        });
        setSelectedImage(null);
        setDietaryTags(prev => prev.map(tag => ({ ...tag, selected: false })));
        setDescriptionLength(0);
    };

    // Filter items
    const filteredItems = menuItems.filter(item => {
        const matchesSearch = searchQuery === '' ||
            item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.description.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    // Categories from existing items + default
    const categories = ['All', ...new Set(menuItems.map(item => item.category).filter(Boolean))];

    // Render List View
    const renderListView = () => (
        <>
            {/* Search Bar */}
            <View style={styles.searchContainer}>
                <View style={styles.searchInputContainer}>
                    <MaterialIcons name="search" size={20} color={COLORS.text.secondary} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search menu items..."
                        placeholderTextColor={COLORS.text.secondary}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                </View>
            </View>

            {/* Categories */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesScroll}>
                {categories.map(category => (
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

            {/* Menu Items List */}
            {loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={COLORS.primary.orange} />
                    <Text style={styles.loadingText}>Loading menu items...</Text>
                </View>
            ) : filteredItems.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <MaterialIcons name="restaurant-menu" size={64} color={COLORS.text.secondary} />
                    <Text style={styles.emptyText}>No menu items found</Text>
                    <Text style={styles.emptySubtext}>
                        {searchQuery || selectedCategory !== 'All'
                            ? 'Try a different search'
                            : 'Add your first menu item'}
                    </Text>
                </View>
            ) : (
                <ScrollView style={styles.itemsList}>
                    {filteredItems.map(item => (
                        <View key={item.id} style={styles.menuItemCard}>
                            <Image
                                source={{ uri: item.image || 'https://via.placeholder.com/150' }}
                                style={styles.menuItemImage}
                            />
                            <View style={styles.menuItemContent}>
                                <View style={styles.menuItemHeader}>
                                    <View>
                                        <Text style={styles.menuItemName}>{item.name}</Text>
                                        <Text style={styles.menuItemCategory}>{item.category}</Text>
                                    </View>
                                    <View style={styles.menuItemActions}>
                                        <TouchableOpacity onPress={() => {
                                            setMode('edit');
                                            router.setParams({ id: item.id! });
                                        }}>
                                            <MaterialIcons name="edit" size={20} color={COLORS.primary.orange} />
                                        </TouchableOpacity>
                                        <TouchableOpacity onPress={() => handleDeleteMenuItem(item.id!)}>
                                            <MaterialIcons name="delete" size={20} color={COLORS.state.error} />
                                        </TouchableOpacity>
                                    </View>
                                </View>

                                <Text style={styles.menuItemDescription} numberOfLines={2}>
                                    {item.description}
                                </Text>

                                <View style={styles.menuItemFooter}>
                                    <Text style={styles.menuItemPrice}>R {item.price.toFixed(2)}</Text>
                                    <Switch
                                        value={item.available}
                                        onValueChange={() => handleToggleAvailability(item.id!, item.available)}
                                        trackColor={{ false: COLORS.neutral.border, true: COLORS.primary.orange }}
                                        thumbColor="#ffffff"
                                    />
                                </View>
                            </View>
                        </View>
                    ))}
                </ScrollView>
            )}
        </>
    );

    // Render Form View
    const renderFormView = () => (
        <ScrollView style={styles.formScroll}>
            {/* Image Upload */}
            <View style={styles.imageUploadSection}>
                <TouchableOpacity style={styles.imageUploadButton} onPress={pickImage}>
                    {selectedImage ? (
                        <Image source={{ uri: selectedImage }} style={styles.selectedImage} />
                    ) : (
                        <>
                            <MaterialIcons name="add-a-photo" size={32} color={COLORS.primary.orange} />
                            <Text style={styles.imageUploadText}>Add Photo</Text>
                        </>
                    )}
                </TouchableOpacity>
            </View>

            {/* Form Fields */}
            <View style={styles.formSection}>
                <Text style={styles.sectionTitle}>Item Details</Text>

                <View style={styles.formGroup}>
                    <Text style={styles.label}>Name *</Text>
                    <TextInput
                        style={styles.input}
                        value={formData.name}
                        onChangeText={(text) => setFormData({ ...formData, name: text })}
                        placeholder="Enter item name"
                        placeholderTextColor={COLORS.text.secondary}
                    />
                </View>

                <View style={styles.formGroup}>
                    <Text style={styles.label}>Description</Text>
                    <TextInput
                        style={[styles.input, styles.textArea]}
                        value={formData.description}
                        onChangeText={(text) => {
                            setFormData({ ...formData, description: text });
                            setDescriptionLength(text.length);
                        }}
                        placeholder="Enter description"
                        placeholderTextColor={COLORS.text.secondary}
                        multiline
                        numberOfLines={3}
                        maxLength={200}
                    />
                    <Text style={styles.charCount}>{descriptionLength}/200</Text>
                </View>

                <View style={styles.formGroup}>
                    <Text style={styles.label}>Price *</Text>
                    <TextInput
                        style={styles.input}
                        value={formData.price}
                        onChangeText={(text) => setFormData({ ...formData, price: text })}
                        placeholder="0.00"
                        placeholderTextColor={COLORS.text.secondary}
                        keyboardType="decimal-pad"
                    />
                </View>

                <View style={styles.formGroup}>
                    <Text style={styles.label}>Category</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                        {CATEGORIES.map(category => (
                            <TouchableOpacity
                                key={category}
                                style={[
                                    styles.categoryPill,
                                    formData.category === category && styles.categoryPillActive
                                ]}
                                onPress={() => setFormData({ ...formData, category })}
                            >
                                <Text style={[
                                    styles.categoryPillText,
                                    formData.category === category && styles.categoryPillTextActive
                                ]}>
                                    {category}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>

                {/* Dietary Tags */}
                <View style={styles.formGroup}>
                    <Text style={styles.label}>Tags</Text>
                    <View style={styles.tagsContainer}>
                        {dietaryTags.map(tag => (
                            <TouchableOpacity
                                key={tag.id}
                                style={[
                                    styles.tag,
                                    tag.selected && styles.tagActive
                                ]}
                                onPress={() => setDietaryTags(prev => prev.map(t =>
                                    t.id === tag.id ? { ...t, selected: !t.selected } : t
                                ))}
                            >
                                <MaterialIcons name={tag.icon as any} size={16} color={tag.selected ? COLORS.primary.orange : COLORS.text.secondary} />
                                <Text style={[styles.tagText, tag.selected && styles.tagTextActive]}>
                                    {tag.label}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* Toggles */}
                <View style={styles.toggleGroup}>
                    <View style={styles.toggleItem}>
                        <Text style={styles.toggleLabel}>Available</Text>
                        <Switch
                            value={formData.available}
                            onValueChange={(value) => setFormData({ ...formData, available: value })}
                            trackColor={{ false: COLORS.neutral.border, true: COLORS.primary.orange }}
                        />
                    </View>

                    <View style={styles.toggleItem}>
                        <Text style={styles.toggleLabel}>Featured</Text>
                        <Switch
                            value={formData.featured}
                            onValueChange={(value) => setFormData({ ...formData, featured: value })}
                            trackColor={{ false: COLORS.neutral.border, true: COLORS.primary.orange }}
                        />
                    </View>
                </View>
            </View>
        </ScrollView>
    );

    // Main Render
    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => {
                    if (mode === 'list') {
                        router.back();
                    } else {
                        setMode('list');
                        resetForm();
                    }
                }}>
                    <MaterialIcons name="arrow-back" size={24} color={COLORS.text.primary} />
                </TouchableOpacity>

                <Text style={styles.headerTitle}>
                    {mode === 'list' ? 'Menu Management' : mode === 'edit' ? 'Edit Item' : 'Add New Item'}
                </Text>

                {mode === 'list' ? (
                    <TouchableOpacity onPress={() => setMode('add')}>
                        <MaterialIcons name="add" size={24} color={COLORS.primary.orange} />
                    </TouchableOpacity>
                ) : (
                    <TouchableOpacity onPress={handleSaveMenuItem} disabled={loading}>
                        <Text style={[styles.saveButton, loading && { opacity: 0.5 }]}>
                            {loading ? 'Saving...' : 'Save'}
                        </Text>
                    </TouchableOpacity>
                )}
            </View>

            {/* Content */}
            {mode === 'list' ? renderListView() : renderFormView()}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.neutral.background,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingTop: Platform.OS === 'ios' ? 60 : 40,
        paddingBottom: 20,
        backgroundColor: COLORS.neutral.surface,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.neutral.border,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: COLORS.text.primary,
    },
    saveButton: {
        color: COLORS.primary.orange,
        fontSize: 16,
        fontWeight: '600',
    },
    searchContainer: {
        paddingHorizontal: 20,
        paddingTop: 20,
    },
    searchInputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.neutral.surface,
        borderRadius: 12,
        paddingHorizontal: 16,
        height: 48,
        borderWidth: 1,
        borderColor: COLORS.neutral.border,
    },
    searchInput: {
        flex: 1,
        color: COLORS.text.primary,
        fontSize: 16,
        marginLeft: 12,
    },
    categoriesScroll: {
        paddingHorizontal: 20,
        marginVertical: 16,
    },
    categoryChip: {
        paddingHorizontal: 20,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: COLORS.neutral.surface,
        borderWidth: 1,
        borderColor: COLORS.neutral.border,
        marginRight: 8,
    },
    categoryChipActive: {
        backgroundColor: COLORS.primary.orange,
        borderColor: COLORS.primary.orange,
    },
    categoryText: {
        color: COLORS.text.secondary,
        fontSize: 14,
        fontWeight: '500',
    },
    categoryTextActive: {
        color: '#FFFFFF',
        fontWeight: '700',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 60,
    },
    loadingText: {
        color: COLORS.text.secondary,
        marginTop: 16,
        fontSize: 16,
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 60,
    },
    emptyText: {
        color: COLORS.text.primary,
        fontSize: 18,
        fontWeight: '700',
        marginTop: 16,
    },
    emptySubtext: {
        color: COLORS.text.secondary,
        fontSize: 14,
        marginTop: 4,
        textAlign: 'center',
    },
    itemsList: {
        paddingHorizontal: 20,
        paddingBottom: 20,
    },
    menuItemCard: {
        flexDirection: 'row',
        backgroundColor: COLORS.neutral.surface,
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: COLORS.neutral.border,
    },
    menuItemImage: {
        width: 80,
        height: 80,
        borderRadius: 12,
        backgroundColor: '#393028',
    },
    menuItemContent: {
        flex: 1,
        marginLeft: 16,
        justifyContent: 'space-between',
    },
    menuItemHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 8,
    },
    menuItemName: {
        color: COLORS.text.primary,
        fontSize: 16,
        fontWeight: '700',
        marginBottom: 4,
    },
    menuItemCategory: {
        color: COLORS.primary.orange,
        fontSize: 12,
        fontWeight: '600',
    },
    menuItemActions: {
        flexDirection: 'row',
        gap: 12,
    },
    menuItemDescription: {
        color: COLORS.text.secondary,
        fontSize: 14,
        lineHeight: 20,
        marginBottom: 12,
    },
    menuItemFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    menuItemPrice: {
        color: COLORS.primary.orange,
        fontSize: 16,
        fontWeight: '700',
    },
    // Form Styles
    formScroll: {
        flex: 1,
        paddingHorizontal: 20,
    },
    imageUploadSection: {
        alignItems: 'center',
        marginVertical: 24,
    },
    imageUploadButton: {
        width: 120,
        height: 120,
        borderRadius: 16,
        backgroundColor: COLORS.neutral.surface,
        borderWidth: 2,
        borderColor: COLORS.neutral.border,
        borderStyle: 'dashed',
        justifyContent: 'center',
        alignItems: 'center',
    },
    selectedImage: {
        width: '100%',
        height: '100%',
        borderRadius: 14,
    },
    imageUploadText: {
        color: COLORS.primary.orange,
        marginTop: 8,
        fontSize: 14,
        fontWeight: '600',
    },
    formSection: {
        marginBottom: 40,
    },
    sectionTitle: {
        color: COLORS.text.primary,
        fontSize: 18,
        fontWeight: '700',
        marginBottom: 16,
    },
    formGroup: {
        marginBottom: 20,
    },
    label: {
        color: COLORS.text.primary,
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 8,
    },
    input: {
        backgroundColor: COLORS.neutral.surface,
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 14,
        color: COLORS.text.primary,
        fontSize: 16,
        borderWidth: 1,
        borderColor: COLORS.neutral.border,
    },
    textArea: {
        minHeight: 100,
        textAlignVertical: 'top',
    },
    charCount: {
        color: COLORS.text.secondary,
        fontSize: 12,
        textAlign: 'right',
        marginTop: 4,
    },
    categoryPill: {
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 20,
        backgroundColor: COLORS.neutral.surface,
        borderWidth: 1,
        borderColor: COLORS.neutral.border,
        marginRight: 8,
    },
    categoryPillActive: {
        backgroundColor: COLORS.primary.orange,
        borderColor: COLORS.primary.orange,
    },
    categoryPillText: {
        color: COLORS.text.secondary,
        fontSize: 14,
        fontWeight: '500',
    },
    categoryPillTextActive: {
        color: '#FFFFFF',
        fontWeight: '600',
    },
    tagsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    tag: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.neutral.surface,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: COLORS.neutral.border,
        gap: 6,
    },
    tagActive: {
        backgroundColor: 'rgba(236, 127, 19, 0.1)',
        borderColor: COLORS.primary.orange,
    },
    tagText: {
        color: COLORS.text.secondary,
        fontSize: 12,
        fontWeight: '500',
    },
    tagTextActive: {
        color: COLORS.primary.orange,
        fontWeight: '600',
    },
    toggleGroup: {
        gap: 16,
    },
    toggleItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: COLORS.neutral.surface,
        padding: 16,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: COLORS.neutral.border,
    },
    toggleLabel: {
        color: COLORS.text.primary,
        fontSize: 16,
        fontWeight: '600',
    },
});