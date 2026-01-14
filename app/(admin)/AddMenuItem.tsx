import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    SafeAreaView,
    TextInput,
    Switch,
    Image,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { getAuth } from 'firebase/auth';
import {
    collection,
    doc,
    addDoc,
    updateDoc,
    getDoc,
    deleteDoc,
    serverTimestamp
} from 'firebase/firestore';
import { db } from '../../src/config/firebase';

interface DietaryTag {
    id: string;
    label: string;
    icon: string;
    selected: boolean;
}

interface MenuItemData {
    id?: string;
    name: string;
    description: string;
    price: number;
    taxRate?: number;
    category: string;
    available: boolean;
    featured: boolean;
    image: string;
    tags?: string[];
    createdBy?: string;
    createdAt?: any;
    updatedAt?: any;
    calories?: number;
    preparationTime?: number;
    rating?: number;
    province?: string;
}

export default function AddMenuItem() {
    const router = useRouter();
    const params = useLocalSearchParams();
    const itemId = params.id as string;

    const isEditing = !!itemId;

    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: '',
        taxRate: '5',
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

    const [descriptionLength, setDescriptionLength] = useState(0);
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [existingItem, setExistingItem] = useState<MenuItemData | null>(null);
    const [isAdmin, setIsAdmin] = useState(false);

    const categories = ['Main Course', 'Appetizer', 'Dessert', 'Drinks', 'Traditional'];

    // Check admin status on component mount
    useEffect(() => {
        checkAdminStatus();
    }, []);

    // Load existing data when editing
    useEffect(() => {
        if (isEditing && itemId && isAdmin) {
            loadExistingItem();
        }
    }, [isEditing, itemId, isAdmin]);

    const checkAdminStatus = async () => {
        const auth = getAuth();
        const user = auth.currentUser;

        if (!user) {
            Alert.alert('Authentication Required', 'Please sign in to access this feature');
            router.back();
            return;
        }

        try {
            // Get custom claims from token (force refresh)
            const idTokenResult = await user.getIdTokenResult(true);
            console.log('Custom claims:', idTokenResult.claims);

            // Check for admin claim
            const hasAdminClaim = !!idTokenResult.claims.admin;

            if (hasAdminClaim) {
                console.log('Admin access granted via custom claim');
                setIsAdmin(true);
                return;
            }

            // Check Firestore user document
            const userDoc = await getDoc(doc(db, 'users', user.uid));

            if (userDoc.exists()) {
                const userData = userDoc.data();
                const isAdminInFirestore = userData.role === 'admin' || userData.isAdmin === true;

                if (isAdminInFirestore) {
                    console.log('Admin access granted via Firestore');
                    setIsAdmin(true);
                    return;
                }
            }

            // Check email against admin emails
            const adminEmails = ['testuser1@gmail.com', 'admin@meglab.com', 'mbusokr26@gmail.com'];
            const isEmailAdmin = adminEmails.includes(user.email?.toLowerCase() || '');

            if (isEmailAdmin) {
                console.log('Admin access granted via email');
                setIsAdmin(true);
                return;
            }

            // If none of the above, deny access
            console.log('Access denied - not admin');
            Alert.alert('Access Denied', 'You need administrator privileges to manage menu items');
            router.back();

        } catch (error) {
            console.error('Error checking admin status:', error);
            Alert.alert('Error', 'Failed to verify permissions');
            router.back();
        }
    };

    const loadExistingItem = async () => {
        try {
            setIsLoading(true);
            const menuItemRef = doc(db, 'menuItems', itemId);
            const menuItemSnap = await getDoc(menuItemRef);

            if (menuItemSnap.exists()) {
                const data = menuItemSnap.data();

                // Create properly typed data
                const existingItemData: MenuItemData = {
                    id: menuItemSnap.id,
                    name: data.name || '',
                    description: data.description || '',
                    price: data.price || 0,
                    taxRate: data.taxRate || 5,
                    category: data.category || 'Main Course',
                    available: data.isAvailable ?? data.available ?? true,
                    featured: data.featured || false,
                    image: data.imageUrl || data.image || '',
                    tags: data.tags || [],
                    createdBy: data.createdBy || '',
                    createdAt: data.createdAt,
                    updatedAt: data.updatedAt,
                    calories: data.calories || 0,
                    preparationTime: data.preparationTime || 15,
                    rating: data.rating || 0,
                    province: data.province || 'Gauteng',
                };

                setExistingItem(existingItemData);

                // Update form state
                setFormData({
                    name: existingItemData.name || '',
                    description: existingItemData.description || '',
                    price: existingItemData.price?.toString() || '',
                    taxRate: existingItemData.taxRate?.toString() || '5',
                    category: existingItemData.category || 'Main Course',
                    available: existingItemData.available,
                    featured: existingItemData.featured || false,
                    image: existingItemData.image || '',
                });

                setSelectedImage(existingItemData.image || null);
                setDescriptionLength(existingItemData.description?.length || 0);

                // Update dietary tags
                if (existingItemData.tags) {
                    setDietaryTags(prev => prev.map(tag => ({
                        ...tag,
                        selected: existingItemData.tags?.some(t =>
                            t.toLowerCase() === tag.label.toLowerCase()
                        ) || false
                    })));
                }
            } else {
                Alert.alert('Not Found', 'Menu item not found');
                router.back();
            }
        } catch (error) {
            console.error('Error loading menu item:', error);
            Alert.alert('Error', 'Failed to load menu item');
            router.back();
        } finally {
            setIsLoading(false);
        }
    };

    const pickImage = async () => {
        if (!isAdmin) return;

        const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (!permissionResult.granted) {
            Alert.alert('Permission Required', 'Please allow access to your photo library to upload images.');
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

    // Helper function to validate form
    const validateForm = () => {
        if (!formData.name.trim()) {
            Alert.alert('Missing Information', 'Please enter an item name');
            return false;
        }

        if (!formData.price) {
            Alert.alert('Missing Information', 'Please enter a price');
            return false;
        }

        const price = parseFloat(formData.price);
        if (isNaN(price) || price <= 0) {
            Alert.alert('Invalid Price', 'Please enter a valid price greater than 0');
            return false;
        }

        return true;
    };

    const handleSave = async () => {
        if (!isAdmin) {
            Alert.alert('Access Denied', 'You need administrator privileges to save menu items');
            return;
        }

        if (!validateForm()) {
            return;
        }

        setIsLoading(true);

        try {
            const auth = getAuth();
            const user = auth.currentUser;

            if (!user) {
                throw new Error('User not authenticated');
            }

            // Prepare the data for Firestore
            const itemData: any = {
                name: formData.name.trim(),
                description: formData.description.trim(),
                price: parseFloat(formData.price),
                category: formData.category,
                isAvailable: formData.available,
                available: formData.available, // Keep both for compatibility
                featured: formData.featured,
                imageUrl: selectedImage || formData.image || '',
                image: selectedImage || formData.image || '', // Keep both for compatibility
                tags: dietaryTags
                    .filter(tag => tag.selected)
                    .map(tag => tag.label.toLowerCase()),
                createdBy: user.uid,
                updatedAt: serverTimestamp(),
                calories: 0,
                preparationTime: 15,
                rating: 0,
                totalRating: 0,
                ratingCount: 0,
                province: 'Gauteng',
            };

            if (isEditing && itemId) {
                // Update existing document
                const menuItemRef = doc(db, 'menuItems', itemId);
                await updateDoc(menuItemRef, itemData);

                console.log('Item updated successfully:', itemId);
                Alert.alert('Success', 'Item updated successfully!');
            } else {
                // Create new document
                itemData.createdAt = serverTimestamp();
                itemData.createdBy = user.uid;
                itemData.status = 'active';
                itemData.viewCount = 0;
                itemData.orderCount = 0;

                // Generate a custom ID if needed, or let Firestore generate it
                const docRef = await addDoc(collection(db, 'menuItems'), itemData);

                console.log('Item created with ID:', docRef.id);
                Alert.alert('Success', 'Item added successfully!');
            }

            // Navigate back after a short delay
            setTimeout(() => {
                router.back();
            }, 1500);

        } catch (error: any) {
            console.error('Error saving item:', error);

            let errorMessage = 'Failed to save item';
            if (error.code === 'permission-denied') {
                errorMessage = 'Permission denied. Make sure you are logged in as admin.';
            } else if (error.code === 'invalid-argument') {
                errorMessage = 'Invalid data. Please check your inputs.';
            } else if (error.message) {
                errorMessage = error.message;
            }

            Alert.alert('Error', errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!isAdmin) {
            Alert.alert('Access Denied', 'Only admins can delete menu items');
            return;
        }

        Alert.alert(
            'Delete Item',
            'Are you sure you want to delete this item? This action cannot be undone.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        setIsLoading(true);
                        try {
                            await deleteDoc(doc(db, 'menuItems', itemId));
                            Alert.alert('Deleted', 'Item has been deleted');
                            router.back();
                        } catch (error: any) {
                            console.error('Error deleting item:', error);
                            Alert.alert('Error', error.message || 'Failed to delete item');
                        } finally {
                            setIsLoading(false);
                        }
                    }
                }
            ]
        );
    };

    const toggleDietaryTag = (id: string) => {
        setDietaryTags(prev => prev.map(tag =>
            tag.id === id ? { ...tag, selected: !tag.selected } : tag
        ));
    };

    const renderDietaryTag = (tag: DietaryTag) => (
        <TouchableOpacity
            key={tag.id}
            style={[
                styles.dietaryTag,
                tag.selected && styles.dietaryTagSelected
            ]}
            onPress={() => toggleDietaryTag(tag.id)}
            disabled={isLoading}
        >
            <MaterialIcons
                name={tag.icon as any}
                size={20}
                color={tag.selected ? '#ec7f13' : '#b9ab9d'}
            />
            <Text style={[
                styles.dietaryTagText,
                tag.selected && styles.dietaryTagTextSelected
            ]}>
                {tag.label}
            </Text>
        </TouchableOpacity>
    );

    // Show loading while checking admin status
    if (!isAdmin && !isLoading) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#ec7f13" />
                    <Text style={styles.loadingText}>Checking permissions...</Text>
                </View>
            </SafeAreaView>
        );
    }

    if (isLoading && isEditing && !existingItem) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#ec7f13" />
                    <Text style={styles.loadingText}>Loading item...</Text>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardView}
            >
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => router.back()} disabled={isLoading}>
                        <Text style={[styles.cancelButton, isLoading && styles.disabledText]}>Cancel</Text>
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>{isEditing ? 'Edit Item' : 'New Item'}</Text>
                    <TouchableOpacity onPress={handleSave} disabled={isLoading}>
                        <Text style={[styles.saveButton, isLoading && styles.disabledText]}>
                            {isLoading ? 'Saving...' : 'Save'}
                        </Text>
                    </TouchableOpacity>
                </View>

                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.scrollContent}
                >
                    {/* Image Uploader */}
                    <View style={styles.imageUploadSection}>
                        <TouchableOpacity
                            style={styles.imageUploadButton}
                            onPress={pickImage}
                            disabled={isLoading || isUploading || !isAdmin}
                        >
                            {selectedImage ? (
                                <Image source={{ uri: selectedImage }} style={styles.selectedImage} />
                            ) : formData.image ? (
                                <Image source={{ uri: formData.image }} style={styles.selectedImage} />
                            ) : (
                                <>
                                    <View style={styles.imageUploadIcon}>
                                        <MaterialIcons
                                            name={isUploading ? "hourglass-bottom" : "add-a-photo"}
                                            size={32}
                                            color="#ec7f13"
                                        />
                                    </View>
                                    <Text style={styles.imageUploadTitle}>
                                        {isUploading ? 'Uploading...' : 'Upload Photo'}
                                    </Text>
                                    <Text style={styles.imageUploadSubtitle}>Tap to add image</Text>
                                </>
                            )}
                        </TouchableOpacity>
                    </View>

                    {/* Essentials Section */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Essentials</Text>

                        <View style={styles.formGroup}>
                            <Text style={styles.label}>Item Name *</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="e.g., Spicy Tuna Roll"
                                placeholderTextColor="#b9ab9d"
                                value={formData.name}
                                onChangeText={(text) => setFormData({ ...formData, name: text })}
                                editable={!isLoading && isAdmin}
                            />
                        </View>

                        <View style={styles.formGroup}>
                            <Text style={styles.label}>Description</Text>
                            <TextInput
                                style={[styles.input, styles.textArea]}
                                placeholder="Ingredients and preparation method..."
                                placeholderTextColor="#b9ab9d"
                                value={formData.description}
                                onChangeText={(text) => {
                                    setFormData({ ...formData, description: text });
                                    setDescriptionLength(text.length);
                                }}
                                multiline
                                numberOfLines={4}
                                maxLength={200}
                                editable={!isLoading && isAdmin}
                            />
                            <Text style={styles.charCount}>{descriptionLength}/200</Text>
                        </View>
                    </View>

                    {/* Details Section */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Details</Text>

                        <View style={styles.formGroup}>
                            <Text style={styles.label}>Category</Text>
                            <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                style={styles.categoriesScroll}
                            >
                                {categories.map((category) => (
                                    <TouchableOpacity
                                        key={category}
                                        style={[
                                            styles.categoryPill,
                                            formData.category === category && styles.categoryPillActive
                                        ]}
                                        onPress={() => setFormData({ ...formData, category })}
                                        disabled={isLoading || !isAdmin}
                                    >
                                        <Text style={[
                                            styles.categoryText,
                                            formData.category === category && styles.categoryTextActive
                                        ]}>
                                            {category}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>
                        </View>

                        <View style={styles.formGroup}>
                            <Text style={styles.label}>Dietary Tags</Text>
                            <View style={styles.dietaryTagsContainer}>
                                {dietaryTags.map(renderDietaryTag)}
                            </View>
                        </View>
                    </View>

                    {/* Pricing Section */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Pricing</Text>

                        <View style={styles.row}>
                            <View style={[styles.formGroup, { flex: 1, marginRight: 8 }]}>
                                <Text style={styles.label}>Base Price *</Text>
                                <View style={styles.priceInputContainer}>
                                    <Text style={styles.currencySymbol}>R</Text>
                                    <TextInput
                                        style={[styles.input, { paddingLeft: 30 }]}
                                        placeholder="0.00"
                                        placeholderTextColor="#b9ab9d"
                                        value={formData.price}
                                        onChangeText={(text) => {
                                            // Allow only numbers and decimal point
                                            const cleaned = text.replace(/[^0-9.]/g, '');
                                            // Ensure only one decimal point
                                            const parts = cleaned.split('.');
                                            if (parts.length > 2) {
                                                return;
                                            }
                                            // Limit to 2 decimal places
                                            if (parts[1] && parts[1].length > 2) {
                                                return;
                                            }
                                            setFormData({ ...formData, price: cleaned });
                                        }}
                                        keyboardType="decimal-pad"
                                        editable={!isLoading && isAdmin}
                                    />
                                </View>
                            </View>

                            <View style={[styles.formGroup, { flex: 1, marginLeft: 8 }]}>
                                <Text style={styles.label}>Tax Rate (%)</Text>
                                <TextInput
                                    style={styles.input}
                                    placeholder="e.g. 15"
                                    placeholderTextColor="#b9ab9d"
                                    value={formData.taxRate}
                                    onChangeText={(text) => {
                                        // Allow only numbers
                                        const cleaned = text.replace(/[^0-9]/g, '');
                                        setFormData({ ...formData, taxRate: cleaned });
                                    }}
                                    keyboardType="number-pad"
                                    editable={!isLoading && isAdmin}
                                />
                            </View>
                        </View>
                    </View>

                    {/* Inventory & Settings */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Inventory</Text>

                        <View style={styles.toggleItem}>
                            <View>
                                <Text style={styles.toggleTitle}>Available in stock</Text>
                                <Text style={styles.toggleSubtitle}>Item is visible to customers</Text>
                            </View>
                            <Switch
                                value={formData.available}
                                onValueChange={(value) => setFormData({ ...formData, available: value })}
                                trackColor={{ false: '#54473b', true: '#ec7f13' }}
                                thumbColor="#ffffff"
                                disabled={isLoading || !isAdmin}
                            />
                        </View>

                        <View style={styles.toggleItem}>
                            <View>
                                <Text style={styles.toggleTitle}>Featured Item</Text>
                                <Text style={styles.toggleSubtitle}>Highlight on the menu</Text>
                            </View>
                            <Switch
                                value={formData.featured}
                                onValueChange={(value) => setFormData({ ...formData, featured: value })}
                                trackColor={{ false: '#54473b', true: '#ec7f13' }}
                                thumbColor="#ffffff"
                                disabled={isLoading || !isAdmin}
                            />
                        </View>
                    </View>
                </ScrollView>

                {/* Bottom Action Area */}
                <View style={styles.bottomActions}>
                    <TouchableOpacity
                        style={[styles.saveButtonLarge, (isLoading || !isAdmin) && styles.saveButtonLargeDisabled]}
                        onPress={handleSave}
                        disabled={isLoading || !isAdmin}
                    >
                        {isLoading ? (
                            <ActivityIndicator color="white" />
                        ) : (
                            <>
                                <MaterialIcons name="save" size={20} color="white" />
                                <Text style={styles.saveButtonLargeText}>
                                    {isEditing ? 'Update Item' : 'Save Item'}
                                </Text>
                            </>
                        )}
                    </TouchableOpacity>

                    {isEditing && isAdmin && (
                        <TouchableOpacity
                            style={[styles.deleteButton, isLoading && styles.deleteButtonDisabled]}
                            onPress={handleDelete}
                            disabled={isLoading}
                        >
                            <Text style={styles.deleteButtonText}>Delete Item</Text>
                        </TouchableOpacity>
                    )}
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#221910',
    },
    keyboardView: {
        flex: 1,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        color: '#b9ab9d',
        fontSize: 16,
        marginTop: 16,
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
    cancelButton: {
        color: '#b9ab9d',
        fontSize: 16,
        fontWeight: '500',
    },
    headerTitle: {
        color: 'white',
        fontSize: 18,
        fontWeight: '700',
    },
    saveButton: {
        color: '#ec7f13',
        fontSize: 16,
        fontWeight: '700',
    },
    disabledText: {
        opacity: 0.5,
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingBottom: 120,
    },
    imageUploadSection: {
        marginBottom: 20,
    },
    imageUploadButton: {
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(42, 34, 27, 0.3)',
        borderWidth: 2,
        borderStyle: 'dashed',
        borderColor: '#54473b',
        borderRadius: 16,
        paddingVertical: 40,
        overflow: 'hidden',
    },
    selectedImage: {
        width: '100%',
        height: 200,
        borderRadius: 12,
    },
    imageUploadIcon: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: 'rgba(236, 127, 19, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    imageUploadTitle: {
        color: 'white',
        fontSize: 16,
        fontWeight: '700',
        marginBottom: 4,
    },
    imageUploadSubtitle: {
        color: '#b9ab9d',
        fontSize: 14,
    },
    section: {
        marginBottom: 24,
    },
    sectionTitle: {
        color: 'white',
        fontSize: 18,
        fontWeight: '700',
        marginBottom: 16,
    },
    formGroup: {
        marginBottom: 16,
    },
    label: {
        color: 'white',
        fontSize: 16,
        fontWeight: '500',
        marginBottom: 8,
    },
    input: {
        backgroundColor: '#2A221B',
        borderWidth: 1,
        borderColor: '#54473b',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 14,
        color: 'white',
        fontSize: 16,
    },
    textArea: {
        minHeight: 120,
        textAlignVertical: 'top',
    },
    charCount: {
        color: '#b9ab9d',
        fontSize: 12,
        textAlign: 'right',
        marginTop: 4,
    },
    row: {
        flexDirection: 'row',
    },
    priceInputContainer: {
        position: 'relative',
    },
    currencySymbol: {
        position: 'absolute',
        left: 16,
        top: 14,
        color: '#b9ab9d',
        fontSize: 16,
    },
    categoriesScroll: {
        flexDirection: 'row',
    },
    categoryPill: {
        backgroundColor: '#2A221B',
        borderWidth: 1,
        borderColor: '#54473b',
        borderRadius: 20,
        paddingHorizontal: 20,
        paddingVertical: 10,
        marginRight: 8,
    },
    categoryPillActive: {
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
        fontWeight: '600',
    },
    dietaryTagsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    dietaryTag: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#2A221B',
        borderWidth: 1,
        borderColor: '#54473b',
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 10,
        gap: 8,
    },
    dietaryTagSelected: {
        backgroundColor: 'rgba(236, 127, 19, 0.1)',
        borderColor: '#ec7f13',
    },
    dietaryTagText: {
        color: '#b9ab9d',
        fontSize: 14,
        fontWeight: '500',
    },
    dietaryTagTextSelected: {
        color: '#ec7f13',
    },
    toggleItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#2A221B',
        borderWidth: 1,
        borderColor: '#54473b',
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
    },
    toggleTitle: {
        color: 'white',
        fontSize: 16,
        fontWeight: '700',
        marginBottom: 2,
    },
    toggleSubtitle: {
        color: '#b9ab9d',
        fontSize: 14,
    },
    bottomActions: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: 'rgba(34, 25, 16, 0.95)',
        padding: 20,
        borderTopWidth: 1,
        borderTopColor: 'rgba(84, 71, 59, 0.3)',
    },
    saveButtonLarge: {
        backgroundColor: '#ec7f13',
        borderRadius: 12,
        paddingVertical: 16,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
    },
    saveButtonLargeDisabled: {
        opacity: 0.5,
    },
    saveButtonLargeText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '700',
    },
    deleteButton: {
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: '#ef4444',
        borderRadius: 12,
        paddingVertical: 16,
        marginTop: 12,
    },
    deleteButtonDisabled: {
        opacity: 0.5,
    },
    deleteButtonText: {
        color: '#ef4444',
        fontSize: 16,
        fontWeight: '700',
        textAlign: 'center',
    },
});