import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    SafeAreaView,
    StatusBar,
    Alert,
    TextInput,
    ActivityIndicator,
    Modal,
    Switch,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '../../src/context/AuthContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
    doc, getDoc, setDoc, updateDoc, collection,
    query, where, getDocs, addDoc, deleteDoc
} from 'firebase/firestore';
import { db } from '../../src/config/firebase';

// Define proper types for icon names
type MaterialIconName = React.ComponentProps<typeof MaterialIcons>['name'];

interface UserProfile {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    address: {
        street: string;
        city: string;
        suburb: string;
        province: string;
        postalCode: string;
        label: string;
        isDefault: boolean;
    };
}

interface Address {
    id: string;
    userId: string;
    label: string;
    street: string;
    suburb: string;
    city: string;
    province: string;
    postalCode: string;
    isDefault: boolean;
    icon: MaterialIconName;
    createdAt: string;
}

interface PaymentMethod {
    id: string;
    userId: string;
    type: string;
    last4: string;
    expiry: string;
    cardholderName: string;
    isDefault: boolean;
    icon: MaterialIconName;
    createdAt: string;
}

interface NewAddressForm {
    label: string;
    street: string;
    suburb: string;
    city: string;
    province: string;
    postalCode: string;
    isDefault: boolean;
}

interface NewPaymentForm {
    type: string;
    cardNumber: string;
    expiry: string;
    cvv: string;
    cardholderName: string;
    isDefault: boolean;
}

// RSA Provinces
const RSA_PROVINCES = [
    'Gauteng', 'KwaZulu-Natal', 'Western Cape', 'Eastern Cape',
    'Limpopo', 'Mpumalanga', 'North West', 'Free State', 'Northern Cape'
];

export default function ProfileScreen() {
    const router = useRouter();
    const { user, userData, logout, updateUserProfile, refreshUserData } = useAuth();

    const [profile, setProfile] = useState<UserProfile>({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        address: {
            street: '',
            city: '',
            suburb: '',
            province: '',
            postalCode: '',
            label: 'Home',
            isDefault: true,
        },
    });

    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);

    // Real data from Firestore
    const [addresses, setAddresses] = useState<Address[]>([]);
    const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);

    // Modal states
    const [showAddressModal, setShowAddressModal] = useState(false);
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [showDeleteAddressModal, setShowDeleteAddressModal] = useState(false);
    const [showDeletePaymentModal, setShowDeletePaymentModal] = useState(false);

    // Forms
    const [newAddress, setNewAddress] = useState<NewAddressForm>({
        label: 'Home',
        street: '',
        suburb: '',
        city: '',
        province: '',
        postalCode: '',
        isDefault: false,
    });

    const [newPayment, setNewPayment] = useState<NewPaymentForm>({
        type: 'Visa',
        cardNumber: '',
        expiry: '',
        cvv: '',
        cardholderName: '',
        isDefault: false,
    });

    const [selectedAddress, setSelectedAddress] = useState<Address | null>(null);
    const [selectedPayment, setSelectedPayment] = useState<PaymentMethod | null>(null);

    useEffect(() => {
        if (userData?.uid) {
            loadUserData();
        }
    }, [userData]);

    const loadUserData = async () => {
        if (!userData?.uid) return;

        setFetching(true);
        try {
            // 1. Load user profile from Firestore
            const userDocRef = doc(db, 'users', userData.uid);
            const userDoc = await getDoc(userDocRef);

            if (userDoc.exists()) {
                const userDataFromDb = userDoc.data();
                console.log('Loaded user data:', userDataFromDb);

                setProfile({
                    firstName: userDataFromDb.firstName || userData.displayName?.split(' ')[0] || '',
                    lastName: userDataFromDb.lastName || userData.displayName?.split(' ')[1] || '',
                    email: userDataFromDb.email || userData.email || '',
                    phone: userDataFromDb.phone || '',
                    address: userDataFromDb.address || {
                        street: '',
                        city: '',
                        suburb: '',
                        province: '',
                        postalCode: '',
                        label: 'Home',
                        isDefault: true,
                    },
                });
            }
            const addressesCollectionRef = collection(db, 'addresses');
            const addressesQuery = query(addressesCollectionRef, where('userId', '==', userData.uid));
            const addressesSnapshot = await getDocs(addressesQuery);

            const userAddresses: Address[] = [];
            addressesSnapshot.forEach((doc) => {
                const data = doc.data();
                userAddresses.push({
                    id: doc.id,
                    userId: data.userId,
                    label: data.label || 'Home',
                    street: data.street,
                    suburb: data.suburb || '',
                    city: data.city,
                    province: data.province || '',
                    postalCode: data.postalCode,
                    isDefault: data.isDefault || false,
                    icon: data.icon || 'home',
                    createdAt: data.createdAt,
                });
            });

            userAddresses.sort((a, b) => {
                if (a.isDefault && !b.isDefault) return -1;
                if (!a.isDefault && b.isDefault) return 1;
                return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
            });

            setAddresses(userAddresses);
            console.log('Loaded addresses:', userAddresses.length);

            // 3. Load payment methods from Firestore
            const paymentsCollectionRef = collection(db, 'payments');
            const paymentsQuery = query(paymentsCollectionRef, where('userId', '==', userData.uid));
            const paymentsSnapshot = await getDocs(paymentsQuery);

            const userPayments: PaymentMethod[] = [];
            paymentsSnapshot.forEach((doc) => {
                const data = doc.data();
                userPayments.push({
                    id: doc.id,
                    userId: data.userId,
                    type: data.type || 'Card',
                    last4: data.last4 || '',
                    expiry: data.expiry || '',
                    cardholderName: data.cardholderName || '',
                    isDefault: data.isDefault || false,
                    icon: data.icon || 'credit-card',
                    createdAt: data.createdAt,
                });
            });

            // Sort: default payment first, then by creation date
            userPayments.sort((a, b) => {
                if (a.isDefault && !b.isDefault) return -1;
                if (!a.isDefault && b.isDefault) return 1;
                return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
            });

            setPaymentMethods(userPayments);
            console.log('Loaded payment methods:', userPayments.length);

            // 4. Load from AsyncStorage as fallback
            const savedProfile = await AsyncStorage.getItem('userProfile');
            if (savedProfile) {
                const localProfile = JSON.parse(savedProfile);
                setProfile(prev => ({
                    ...prev,
                    ...localProfile,
                    firstName: prev.firstName || localProfile.firstName,
                    lastName: prev.lastName || localProfile.lastName,
                }));
            }

        } catch (error) {
            console.error('Error loading user data:', error);
            Alert.alert('Error', 'Failed to load profile data');

            // Fallback to AsyncStorage
            try {
                const savedProfile = await AsyncStorage.getItem('userProfile');
                if (savedProfile) {
                    setProfile(JSON.parse(savedProfile));
                }
            } catch (storageError) {
                console.error('Error loading from storage:', storageError);
            }
        } finally {
            setFetching(false);
        }
    };

    const saveProfileData = async (updatedProfile: UserProfile) => {
        if (!userData?.uid) {
            Alert.alert('Error', 'User not authenticated');
            return;
        }

        setLoading(true);
        try {
            // Update user profile using AuthContext
            await updateUserProfile({
                firstName: updatedProfile.firstName,
                lastName: updatedProfile.lastName,
                phone: updatedProfile.phone,
                address: updatedProfile.address,
                displayName: `${updatedProfile.firstName} ${updatedProfile.lastName}`,
            });

            // Also save to AsyncStorage as cache
            await AsyncStorage.setItem('userProfile', JSON.stringify(updatedProfile));

            // Refresh data
            await refreshUserData();
            await loadUserData();

            Alert.alert('Success', 'Profile updated successfully!');
            setIsEditing(false);

        } catch (error: any) {
            console.error('Error saving profile:', error);
            Alert.alert('Error', error.message || 'Failed to save profile');
        } finally {
            setLoading(false);
        }
    };

    const handleSave = () => {
        saveProfileData(profile);
    };

    const handleLogout = async () => {
        Alert.alert(
            'Logout',
            'Are you sure you want to logout?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Logout',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await logout();
                            router.replace('/(auth)/WelcomeScreen');
                        } catch (error) {
                            console.error('Logout error:', error);
                            Alert.alert('Error', 'Failed to logout');
                        }
                    },
                },
            ]
        );
    };

    const handleAddAddress = () => {
        setNewAddress({
            label: 'Home',
            street: '',
            suburb: '',
            city: '',
            province: '',
            postalCode: '',
            isDefault: addresses.length === 0, // First address is default
        });
        setShowAddressModal(true);
    };

    const handleAddPayment = () => {
        setNewPayment({
            type: 'Visa',
            cardNumber: '',
            expiry: '',
            cvv: '',
            cardholderName: '',
            isDefault: paymentMethods.length === 0, // First payment is default
        });
        setShowPaymentModal(true);
    };

    const handleEditAddress = (address: Address) => {
        setSelectedAddress(address);
        setNewAddress({
            label: address.label,
            street: address.street,
            suburb: address.suburb,
            city: address.city,
            province: address.province,
            postalCode: address.postalCode,
            isDefault: address.isDefault,
        });
        setShowAddressModal(true);
    };

    const handleEditPayment = (method: PaymentMethod) => {
        setSelectedPayment(method);
        setNewPayment({
            type: method.type,
            cardNumber: `**** **** **** ${method.last4}`,
            expiry: method.expiry,
            cvv: '',
            cardholderName: method.cardholderName,
            isDefault: method.isDefault,
        });
        setShowPaymentModal(true);
    };

    const handleDeleteAddress = (address: Address) => {
        setSelectedAddress(address);
        setShowDeleteAddressModal(true);
    };

    const handleDeletePayment = (method: PaymentMethod) => {
        setSelectedPayment(method);
        setShowDeletePaymentModal(true);
    };

    const saveAddress = async () => {
        if (!userData?.uid) return;

        try {
            setLoading(true);

            const addressData = {
                userId: userData.uid,
                label: newAddress.label,
                street: newAddress.street,
                suburb: newAddress.suburb,
                city: newAddress.city,
                province: newAddress.province,
                postalCode: newAddress.postalCode,
                isDefault: newAddress.isDefault,
                icon: newAddress.label.toLowerCase() === 'work' ? 'work' :
                    newAddress.label.toLowerCase() === 'home' ? 'home' : 'location-on',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            };

            // If setting as default, update all other addresses to not default
            if (newAddress.isDefault) {
                const updates = addresses.map(addr => ({
                    ...addr,
                    isDefault: false
                }));

                // Update in Firestore
                for (const addr of addresses) {
                    const addrRef = doc(db, 'addresses', addr.id);
                    await updateDoc(addrRef, { isDefault: false });
                }
            }

            if (selectedAddress) {
                // Update existing address
                const addressRef = doc(db, 'addresses', selectedAddress.id);
                await updateDoc(addressRef, addressData);
            } else {
                // Add new address
                await addDoc(collection(db, 'addresses'), addressData);
            }

            // Refresh addresses
            await loadUserData();

            setShowAddressModal(false);
            setSelectedAddress(null);
            Alert.alert('Success', selectedAddress ? 'Address updated!' : 'Address added!');

        } catch (error) {
            console.error('Error saving address:', error);
            Alert.alert('Error', 'Failed to save address');
        } finally {
            setLoading(false);
        }
    };

    const savePayment = async () => {
        if (!userData?.uid) return;

        // Validate card number
        const cardNumber = newPayment.cardNumber.replace(/\s/g, '');
        if (cardNumber.length < 13 || cardNumber.length > 19) {
            Alert.alert('Error', 'Please enter a valid card number');
            return;
        }

        if (!newPayment.expiry.match(/^(0[1-9]|1[0-2])\/([0-9]{2})$/)) {
            Alert.alert('Error', 'Please enter expiry in MM/YY format');
            return;
        }

        if (!newPayment.cvv.match(/^[0-9]{3,4}$/)) {
            Alert.alert('Error', 'Please enter a valid CVV');
            return;
        }

        try {
            setLoading(true);

            const last4 = cardNumber.slice(-4);
            const paymentData = {
                userId: userData.uid,
                type: newPayment.type,
                last4: last4,
                expiry: newPayment.expiry,
                cardholderName: newPayment.cardholderName,
                isDefault: newPayment.isDefault,
                icon: newPayment.type.toLowerCase() === 'apple pay' ? 'apple' : 'credit-card',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            };

            // If setting as default, update all other payments to not default
            if (newPayment.isDefault) {
                for (const method of paymentMethods) {
                    const paymentRef = doc(db, 'payments', method.id);
                    await updateDoc(paymentRef, { isDefault: false });
                }
            }

            if (selectedPayment) {
                // Update existing payment
                const paymentRef = doc(db, 'payments', selectedPayment.id);
                await updateDoc(paymentRef, paymentData);
            } else {
                // Add new payment - Note: In production, use Stripe or similar for payment processing
                await addDoc(collection(db, 'payments'), paymentData);
            }

            // Refresh payments
            await loadUserData();

            setShowPaymentModal(false);
            setSelectedPayment(null);
            Alert.alert('Success', selectedPayment ? 'Payment method updated!' : 'Payment method added!');

        } catch (error) {
            console.error('Error saving payment:', error);
            Alert.alert('Error', 'Failed to save payment method');
        } finally {
            setLoading(false);
        }
    };

    const deleteAddress = async () => {
        if (!selectedAddress) return;

        try {
            setLoading(true);

            // Check if this is the default address
            if (selectedAddress.isDefault && addresses.length > 1) {
                // Make another address default
                const otherAddress = addresses.find(addr => addr.id !== selectedAddress.id);
                if (otherAddress) {
                    const otherAddrRef = doc(db, 'addresses', otherAddress.id);
                    await updateDoc(otherAddrRef, { isDefault: true });
                }
            }

            // Delete the address
            const addressRef = doc(db, 'addresses', selectedAddress.id);
            await deleteDoc(addressRef);

            // Refresh addresses
            await loadUserData();

            setShowDeleteAddressModal(false);
            setSelectedAddress(null);
            Alert.alert('Success', 'Address deleted!');

        } catch (error) {
            console.error('Error deleting address:', error);
            Alert.alert('Error', 'Failed to delete address');
        } finally {
            setLoading(false);
        }
    };

    const deletePayment = async () => {
        if (!selectedPayment) return;

        try {
            setLoading(true);

            // Check if this is the default payment
            if (selectedPayment.isDefault && paymentMethods.length > 1) {
                // Make another payment default
                const otherPayment = paymentMethods.find(method => method.id !== selectedPayment.id);
                if (otherPayment) {
                    const otherPaymentRef = doc(db, 'payments', otherPayment.id);
                    await updateDoc(otherPaymentRef, { isDefault: true });
                }
            }

            // Delete the payment
            const paymentRef = doc(db, 'payments', selectedPayment.id);
            await deleteDoc(paymentRef);

            // Refresh payments
            await loadUserData();

            setShowDeletePaymentModal(false);
            setSelectedPayment(null);
            Alert.alert('Success', 'Payment method deleted!');

        } catch (error) {
            console.error('Error deleting payment:', error);
            Alert.alert('Error', 'Failed to delete payment method');
        } finally {
            setLoading(false);
        }
    };

    const updateField = (field: keyof UserProfile, value: any) => {
        setProfile(prev => ({ ...prev, [field]: value }));
    };

    const updateAddressField = (field: keyof UserProfile['address'], value: any) => {
        setProfile(prev => ({
            ...prev,
            address: {
                ...prev.address,
                [field]: value,
            },
        }));
    };

    const formatPhoneNumber = (value: string) => {
        const cleaned = value.replace(/\D/g, '');
        const match = cleaned.match(/^(\d{2})(\d{3})(\d{3})(\d{4})$/);
        if (match) {
            return `+${match[1]} ${match[2]} ${match[3]} ${match[4]}`;
        }
        return value;
    };

    // Helper to get user initials for avatar
    const getUserInitials = () => {
        if (profile.firstName && profile.lastName) {
            return `${profile.firstName.charAt(0)}${profile.lastName.charAt(0)}`.toUpperCase();
        }
        if (userData?.displayName) {
            const names = userData.displayName.split(' ');
            return `${names[0]?.charAt(0) || ''}${names[1]?.charAt(0) || ''}`.toUpperCase();
        }
        return 'U';
    };

    // Format expiry date for display
    const formatExpiry = (expiry: string) => {
        if (!expiry) return '';
        return expiry.replace(/(\d{2})(\d{2})/, '$1/$2');
    };

    if (fetching) {
        return (
            <SafeAreaView style={styles.container}>
                <StatusBar barStyle="light-content" backgroundColor="#221910" />
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#ec7f13" />
                    <Text style={styles.loadingText}>Loading profile...</Text>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#221910" />

            {/* Top App Bar */}
            <View style={styles.topAppBar}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => router.back()}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                    <MaterialIcons name="arrow-back-ios-new" size={24} color="white" />
                </TouchableOpacity>

                <Text style={styles.appBarTitle}>Profile</Text>

                {!isEditing ? (
                    <TouchableOpacity
                        style={styles.editButton}
                        onPress={() => setIsEditing(true)}
                    >
                        <Text style={styles.editButtonText}>Edit</Text>
                    </TouchableOpacity>
                ) : (
                    <TouchableOpacity
                        style={styles.editButton}
                        onPress={() => setIsEditing(false)}
                    >
                        <Text style={styles.editButtonText}>Cancel</Text>
                    </TouchableOpacity>
                )}
            </View>

            <ScrollView
                style={styles.scrollView}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {/* Profile Header */}
                <View style={styles.profileHeader}>
                    <TouchableOpacity style={styles.avatarContainer}>
                        <View style={styles.avatar}>
                            <Text style={styles.avatarText}>
                                {getUserInitials()}
                            </Text>
                        </View>
                        <View style={styles.cameraIcon}>
                            <MaterialIcons name="photo-camera" size={16} color="white" />
                        </View>
                    </TouchableOpacity>

                    <Text style={styles.userName}>
                        {profile.firstName || 'User'} {profile.lastName}
                    </Text>
                    <Text style={styles.userEmail}>{profile.email}</Text>
                    <Text style={styles.userRole}>{userData?.role === 'admin' ? 'Administrator' : 'Customer'}</Text>
                </View>

                {/* Personal Information Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Personal Information</Text>

                    {isEditing ? (
                        <>
                            <View style={styles.inputRow}>
                                <View style={styles.inputContainer}>
                                    <Text style={styles.inputLabel}>First Name</Text>
                                    <TextInput
                                        style={styles.textInput}
                                        value={profile.firstName}
                                        onChangeText={(text) => updateField('firstName', text)}
                                        placeholder="First Name"
                                        placeholderTextColor="#666"
                                    />
                                </View>

                                <View style={styles.inputContainer}>
                                    <Text style={styles.inputLabel}>Last Name</Text>
                                    <TextInput
                                        style={styles.textInput}
                                        value={profile.lastName}
                                        onChangeText={(text) => updateField('lastName', text)}
                                        placeholder="Last Name"
                                        placeholderTextColor="#666"
                                    />
                                </View>
                            </View>

                            <View style={styles.inputContainer}>
                                <Text style={styles.inputLabel}>Email</Text>
                                <TextInput
                                    style={styles.textInput}
                                    value={profile.email}
                                    onChangeText={(text) => updateField('email', text)}
                                    placeholder="Email"
                                    placeholderTextColor="#666"
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                    editable={false}
                                />
                            </View>

                            <View style={styles.inputContainer}>
                                <Text style={styles.inputLabel}>Phone Number</Text>
                                <TextInput
                                    style={styles.textInput}
                                    value={profile.phone}
                                    onChangeText={(text) => updateField('phone', formatPhoneNumber(text))}
                                    placeholder="+27 11 123 4567"
                                    placeholderTextColor="#666"
                                    keyboardType="phone-pad"
                                />
                            </View>

                            <View style={styles.inputContainer}>
                                <Text style={styles.inputLabel}>Street Address</Text>
                                <TextInput
                                    style={styles.textInput}
                                    value={profile.address.street}
                                    onChangeText={(text) => updateAddressField('street', text)}
                                    placeholder="123 Main Street"
                                    placeholderTextColor="#666"
                                />
                            </View>

                            <View style={styles.inputRow}>
                                <View style={styles.inputContainer}>
                                    <Text style={styles.inputLabel}>Suburb</Text>
                                    <TextInput
                                        style={styles.textInput}
                                        value={profile.address.suburb}
                                        onChangeText={(text) => updateAddressField('suburb', text)}
                                        placeholder="Sandton"
                                        placeholderTextColor="#666"
                                    />
                                </View>

                                <View style={styles.inputContainer}>
                                    <Text style={styles.inputLabel}>City</Text>
                                    <TextInput
                                        style={styles.textInput}
                                        value={profile.address.city}
                                        onChangeText={(text) => updateAddressField('city', text)}
                                        placeholder="Johannesburg"
                                        placeholderTextColor="#666"
                                    />
                                </View>
                            </View>

                            <View style={styles.inputRow}>
                                <View style={styles.inputContainer}>
                                    <Text style={styles.inputLabel}>Province</Text>
                                    <TextInput
                                        style={styles.textInput}
                                        value={profile.address.province}
                                        onChangeText={(text) => updateAddressField('province', text)}
                                        placeholder="Gauteng"
                                        placeholderTextColor="#666"
                                    />
                                </View>

                                <View style={styles.inputContainer}>
                                    <Text style={styles.inputLabel}>Postal Code</Text>
                                    <TextInput
                                        style={styles.textInput}
                                        value={profile.address.postalCode}
                                        onChangeText={(text) => updateAddressField('postalCode', text)}
                                        placeholder="2001"
                                        placeholderTextColor="#666"
                                        keyboardType="number-pad"
                                    />
                                </View>
                            </View>
                        </>
                    ) : (
                        <>
                            <View style={styles.infoRow}>
                                <MaterialIcons name="person" size={20} color="#ec7f13" />
                                <Text style={styles.infoLabel}>Name</Text>
                                <Text style={styles.infoValue}>
                                    {profile.firstName} {profile.lastName}
                                </Text>
                            </View>

                            <View style={styles.infoRow}>
                                <MaterialIcons name="mail" size={20} color="#ec7f13" />
                                <Text style={styles.infoLabel}>Email</Text>
                                <Text style={styles.infoValue}>{profile.email}</Text>
                            </View>

                            <View style={styles.infoRow}>
                                <MaterialIcons name="call" size={20} color="#ec7f13" />
                                <Text style={styles.infoLabel}>Phone</Text>
                                <Text style={styles.infoValue}>{profile.phone || 'Not set'}</Text>
                            </View>

                            {profile.address.street && (
                                <View style={styles.infoRow}>
                                    <MaterialIcons name="location-on" size={20} color="#ec7f13" />
                                    <Text style={styles.infoLabel}>Address</Text>
                                    <Text style={styles.infoValue}>
                                        {profile.address.street}, {profile.address.suburb}
                                        {profile.address.city && `, ${profile.address.city}`}
                                        {profile.address.province && `, ${profile.address.province}`}
                                        {profile.address.postalCode && `, ${profile.address.postalCode}`}
                                    </Text>
                                </View>
                            )}
                        </>
                    )}
                </View>

                {/* Addresses Section */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>My Addresses</Text>
                        <TouchableOpacity onPress={handleAddAddress}>
                            <MaterialIcons name="add" size={24} color="#ec7f13" />
                        </TouchableOpacity>
                    </View>

                    {addresses.length === 0 ? (
                        <View style={styles.emptyState}>
                            <MaterialIcons name="location-on" size={40} color="#666" />
                            <Text style={styles.emptyStateText}>No addresses saved</Text>
                            <Text style={styles.emptyStateSubtext}>Add an address for faster checkout</Text>
                        </View>
                    ) : (
                        addresses.map((address) => (
                            <View key={address.id} style={styles.addressCard}>
                                <View style={styles.addressIcon}>
                                    <MaterialIcons
                                        name={address.icon}
                                        size={24}
                                        color="#ec7f13"
                                    />
                                </View>

                                <View style={styles.addressContent}>
                                    <View style={styles.addressHeader}>
                                        <Text style={styles.addressLabel}>{address.label}</Text>
                                        {address.isDefault && (
                                            <View style={styles.defaultBadge}>
                                                <Text style={styles.defaultBadgeText}>Default</Text>
                                            </View>
                                        )}
                                    </View>
                                    <Text style={styles.addressText}>{address.street}</Text>
                                    <Text style={styles.addressText}>
                                        {address.suburb && `${address.suburb}, `}
                                        {address.city}
                                        {address.province && `, ${address.province}`}
                                        {address.postalCode && `, ${address.postalCode}`}
                                    </Text>
                                </View>

                                <View style={styles.addressActions}>
                                    <TouchableOpacity
                                        style={styles.actionButton}
                                        onPress={() => handleEditAddress(address)}
                                    >
                                        <MaterialIcons name="edit" size={18} color="#666" />
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={styles.actionButton}
                                        onPress={() => handleDeleteAddress(address)}
                                    >
                                        <MaterialIcons name="delete" size={18} color="#ef4444" />
                                    </TouchableOpacity>
                                </View>
                            </View>
                        ))
                    )}
                </View>

                {/* Payment Methods Section */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Payment Methods</Text>
                        <TouchableOpacity onPress={handleAddPayment}>
                            <MaterialIcons name="add" size={24} color="#ec7f13" />
                        </TouchableOpacity>
                    </View>

                    {paymentMethods.length === 0 ? (
                        <View style={styles.emptyState}>
                            <MaterialIcons name="credit-card" size={40} color="#666" />
                            <Text style={styles.emptyStateText}>No payment methods</Text>
                            <Text style={styles.emptyStateSubtext}>Add a payment method for faster checkout</Text>
                        </View>
                    ) : (
                        paymentMethods.map((method) => (
                            <View key={method.id} style={styles.paymentCard}>
                                <View style={styles.paymentIcon}>
                                    <MaterialIcons
                                        name={method.icon}
                                        size={24}
                                        color="#ec7f13"
                                    />
                                </View>

                                <View style={styles.paymentContent}>
                                    <View style={styles.paymentHeader}>
                                        <Text style={styles.paymentType}>
                                            {method.type} ending in {method.last4}
                                        </Text>
                                        {method.isDefault && (
                                            <View style={styles.defaultBadge}>
                                                <Text style={styles.defaultBadgeText}>Default</Text>
                                            </View>
                                        )}
                                    </View>
                                    <Text style={styles.paymentExpiry}>Expires {formatExpiry(method.expiry)}</Text>
                                    {method.cardholderName && (
                                        <Text style={styles.cardholderName}>{method.cardholderName}</Text>
                                    )}
                                </View>

                                <View style={styles.paymentActions}>
                                    <TouchableOpacity
                                        style={styles.actionButton}
                                        onPress={() => handleEditPayment(method)}
                                    >
                                        <MaterialIcons name="edit" size={18} color="#666" />
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={styles.actionButton}
                                        onPress={() => handleDeletePayment(method)}
                                    >
                                        <MaterialIcons name="delete" size={18} color="#ef4444" />
                                    </TouchableOpacity>
                                </View>
                            </View>
                        ))
                    )}
                </View>

                {/* Settings Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Settings</Text>

                    <TouchableOpacity style={styles.settingItem}>
                        <View style={styles.settingIcon}>
                            <MaterialIcons name="notifications" size={24} color="#ec7f13" />
                        </View>
                        <Text style={styles.settingText}>Notifications</Text>
                        <MaterialIcons name="chevron-right" size={24} color="#666" />
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.settingItem}>
                        <View style={styles.settingIcon}>
                            <MaterialIcons name="security" size={24} color="#ec7f13" />
                        </View>
                        <Text style={styles.settingText}>Privacy & Security</Text>
                        <MaterialIcons name="chevron-right" size={24} color="#666" />
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.settingItem}>
                        <View style={styles.settingIcon}>
                            <MaterialIcons name="help" size={24} color="#ec7f13" />
                        </View>
                        <Text style={styles.settingText}>Help & Support</Text>
                        <MaterialIcons name="chevron-right" size={24} color="#666" />
                    </TouchableOpacity>
                </View>

                {/* Logout Button */}
                <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                    <MaterialIcons name="logout" size={24} color="#ef4444" />
                    <Text style={styles.logoutText}>Logout</Text>
                </TouchableOpacity>

                {/* Save Button (when editing) */}
                {isEditing && (
                    <TouchableOpacity
                        style={[styles.saveButton, loading && styles.saveButtonDisabled]}
                        onPress={handleSave}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="white" />
                        ) : (
                            <>
                                <MaterialIcons name="check" size={20} color="white" />
                                <Text style={styles.saveButtonText}>Save Changes</Text>
                            </>
                        )}
                    </TouchableOpacity>
                )}

                {/* Bottom spacer */}
                <View style={styles.bottomSpacer} />
            </ScrollView>

            {/* Add/Edit Address Modal */}
            <Modal
                visible={showAddressModal}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setShowAddressModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>
                                {selectedAddress ? 'Edit Address' : 'Add New Address'}
                            </Text>
                            <TouchableOpacity onPress={() => setShowAddressModal(false)}>
                                <MaterialIcons name="close" size={24} color="#666" />
                            </TouchableOpacity>
                        </View>

                        <ScrollView style={styles.modalScroll}>
                            <View style={styles.modalInputGroup}>
                                <Text style={styles.modalLabel}>Label</Text>
                                <View style={styles.labelButtons}>
                                    {['Home', 'Work', 'Other'].map((label) => (
                                        <TouchableOpacity
                                            key={label}
                                            style={[
                                                styles.labelButton,
                                                newAddress.label === label && styles.labelButtonActive
                                            ]}
                                            onPress={() => setNewAddress({ ...newAddress, label })}
                                        >
                                            <Text style={[
                                                styles.labelButtonText,
                                                newAddress.label === label && styles.labelButtonTextActive
                                            ]}>
                                                {label}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>

                            <View style={styles.modalInputGroup}>
                                <Text style={styles.modalLabel}>Street Address</Text>
                                <TextInput
                                    style={styles.modalTextInput}
                                    value={newAddress.street}
                                    onChangeText={(text) => setNewAddress({ ...newAddress, street: text })}
                                    placeholder="123 Main Street"
                                />
                            </View>

                            <View style={styles.modalInputGroup}>
                                <Text style={styles.modalLabel}>Suburb</Text>
                                <TextInput
                                    style={styles.modalTextInput}
                                    value={newAddress.suburb}
                                    onChangeText={(text) => setNewAddress({ ...newAddress, suburb: text })}
                                    placeholder="Sandton"
                                />
                            </View>

                            <View style={styles.modalInputGroup}>
                                <Text style={styles.modalLabel}>City</Text>
                                <TextInput
                                    style={styles.modalTextInput}
                                    value={newAddress.city}
                                    onChangeText={(text) => setNewAddress({ ...newAddress, city: text })}
                                    placeholder="Johannesburg"
                                />
                            </View>

                            <View style={styles.modalInputGroup}>
                                <Text style={styles.modalLabel}>Province</Text>
                                <View style={styles.provinceButtons}>
                                    {RSA_PROVINCES.map((province) => (
                                        <TouchableOpacity
                                            key={province}
                                            style={[
                                                styles.provinceButton,
                                                newAddress.province === province && styles.provinceButtonActive
                                            ]}
                                            onPress={() => setNewAddress({ ...newAddress, province })}
                                        >
                                            <Text style={[
                                                styles.provinceButtonText,
                                                newAddress.province === province && styles.provinceButtonTextActive
                                            ]}>
                                                {province}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>

                            <View style={styles.modalInputGroup}>
                                <Text style={styles.modalLabel}>Postal Code</Text>
                                <TextInput
                                    style={styles.modalTextInput}
                                    value={newAddress.postalCode}
                                    onChangeText={(text) => setNewAddress({ ...newAddress, postalCode: text })}
                                    placeholder="2001"
                                    keyboardType="number-pad"
                                />
                            </View>

                            <View style={styles.modalInputGroup}>
                                <View style={styles.switchContainer}>
                                    <Text style={styles.switchLabel}>Set as default address</Text>
                                    <Switch
                                        value={newAddress.isDefault}
                                        onValueChange={(value) => setNewAddress({ ...newAddress, isDefault: value })}
                                        trackColor={{ false: '#767577', true: '#ec7f13' }}
                                        thumbColor={newAddress.isDefault ? '#ffffff' : '#f4f3f4'}
                                    />
                                </View>
                            </View>
                        </ScrollView>

                        <View style={styles.modalFooter}>
                            <TouchableOpacity
                                style={[styles.modalButton, styles.modalButtonSecondary]}
                                onPress={() => setShowAddressModal(false)}
                                disabled={loading}
                            >
                                <Text style={styles.modalButtonSecondaryText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.modalButton, styles.modalButtonPrimary]}
                                onPress={saveAddress}
                                disabled={loading || !newAddress.street || !newAddress.city}
                            >
                                {loading ? (
                                    <ActivityIndicator color="white" />
                                ) : (
                                    <Text style={styles.modalButtonPrimaryText}>
                                        {selectedAddress ? 'Update' : 'Add Address'}
                                    </Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Add/Edit Payment Modal */}
            <Modal
                visible={showPaymentModal}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setShowPaymentModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>
                                {selectedPayment ? 'Edit Payment' : 'Add Payment Method'}
                            </Text>
                            <TouchableOpacity onPress={() => setShowPaymentModal(false)}>
                                <MaterialIcons name="close" size={24} color="#666" />
                            </TouchableOpacity>
                        </View>

                        <ScrollView style={styles.modalScroll}>
                            <View style={styles.modalInputGroup}>
                                <Text style={styles.modalLabel}>Card Type</Text>
                                <View style={styles.paymentTypeButtons}>
                                    {['Visa', 'Mastercard'].map((type) => (
                                        <TouchableOpacity
                                            key={type}
                                            style={[
                                                styles.paymentTypeButton,
                                                newPayment.type === type && styles.paymentTypeButtonActive
                                            ]}
                                            onPress={() => setNewPayment({ ...newPayment, type })}
                                        >
                                            <Text style={[
                                                styles.paymentTypeButtonText,
                                                newPayment.type === type && styles.paymentTypeButtonTextActive
                                            ]}>
                                                {type}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>

                            <View style={styles.modalInputGroup}>
                                <Text style={styles.modalLabel}>Card Number</Text>
                                <TextInput
                                    style={styles.modalTextInput}
                                    value={newPayment.cardNumber}
                                    onChangeText={(text) => {
                                        const formatted = text
                                            .replace(/\s/g, '')
                                            .replace(/(\d{4})/g, '$1 ')
                                            .trim();
                                        setNewPayment({ ...newPayment, cardNumber: formatted });
                                    }}
                                    placeholder="1234 5678 9012 3456"
                                    keyboardType="number-pad"
                                    maxLength={19}
                                />
                            </View>

                            <View style={styles.modalInputRow}>
                                <View style={[styles.modalInputGroup, { flex: 1 }]}>
                                    <Text style={styles.modalLabel}>Expiry (MM/YY)</Text>
                                    <TextInput
                                        style={styles.modalTextInput}
                                        value={newPayment.expiry}
                                        onChangeText={(text) => {
                                            const formatted = text
                                                .replace(/\D/g, '')
                                                .replace(/(\d{2})(\d{0,2})/, '$1/$2')
                                                .substring(0, 5);
                                            setNewPayment({ ...newPayment, expiry: formatted });
                                        }}
                                        placeholder="MM/YY"
                                        keyboardType="number-pad"
                                        maxLength={5}
                                    />
                                </View>

                                <View style={{ width: 16 }} />

                                <View style={[styles.modalInputGroup, { flex: 1 }]}>
                                    <Text style={styles.modalLabel}>CVV</Text>
                                    <TextInput
                                        style={styles.modalTextInput}
                                        value={newPayment.cvv}
                                        onChangeText={(text) => {
                                            const cvv = text.replace(/\D/g, '').substring(0, 4);
                                            setNewPayment({ ...newPayment, cvv });
                                        }}
                                        placeholder="123"
                                        keyboardType="number-pad"
                                        maxLength={4}
                                        secureTextEntry
                                    />
                                </View>
                            </View>

                            <View style={styles.modalInputGroup}>
                                <Text style={styles.modalLabel}>Cardholder Name</Text>
                                <TextInput
                                    style={styles.modalTextInput}
                                    value={newPayment.cardholderName}
                                    onChangeText={(text) => setNewPayment({ ...newPayment, cardholderName: text })}
                                    placeholder="JOHN DOE"
                                    autoCapitalize="characters"
                                />
                            </View>

                            <View style={styles.modalInputGroup}>
                                <View style={styles.switchContainer}>
                                    <Text style={styles.switchLabel}>Set as default payment method</Text>
                                    <Switch
                                        value={newPayment.isDefault}
                                        onValueChange={(value) => setNewPayment({ ...newPayment, isDefault: value })}
                                        trackColor={{ false: '#767577', true: '#ec7f13' }}
                                        thumbColor={newPayment.isDefault ? '#ffffff' : '#f4f3f4'}
                                    />
                                </View>
                            </View>
                        </ScrollView>

                        <View style={styles.modalFooter}>
                            <TouchableOpacity
                                style={[styles.modalButton, styles.modalButtonSecondary]}
                                onPress={() => setShowPaymentModal(false)}
                                disabled={loading}
                            >
                                <Text style={styles.modalButtonSecondaryText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.modalButton, styles.modalButtonPrimary]}
                                onPress={savePayment}
                                disabled={loading || !newPayment.cardNumber || !newPayment.expiry || !newPayment.cvv}
                            >
                                {loading ? (
                                    <ActivityIndicator color="white" />
                                ) : (
                                    <Text style={styles.modalButtonPrimaryText}>
                                        {selectedPayment ? 'Update' : 'Add Card'}
                                    </Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Delete Address Confirmation Modal */}
            <Modal
                visible={showDeleteAddressModal}
                animationType="fade"
                transparent={true}
                onRequestClose={() => setShowDeleteAddressModal(false)}
            >
                <View style={styles.confirmModalOverlay}>
                    <View style={styles.confirmModalContent}>
                        <MaterialIcons name="warning" size={48} color="#ef4444" />
                        <Text style={styles.confirmModalTitle}>Delete Address?</Text>
                        <Text style={styles.confirmModalText}>
                            Are you sure you want to delete this address? This action cannot be undone.
                        </Text>
                        {selectedAddress?.isDefault && addresses.length > 1 && (
                            <Text style={styles.confirmModalWarning}>
                                This is your default address. Another address will be set as default.
                            </Text>
                        )}
                        <View style={styles.confirmModalButtons}>
                            <TouchableOpacity
                                style={[styles.confirmModalButton, styles.confirmModalButtonCancel]}
                                onPress={() => setShowDeleteAddressModal(false)}
                                disabled={loading}
                            >
                                <Text style={styles.confirmModalButtonCancelText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.confirmModalButton, styles.confirmModalButtonDelete]}
                                onPress={deleteAddress}
                                disabled={loading}
                            >
                                {loading ? (
                                    <ActivityIndicator color="white" />
                                ) : (
                                    <Text style={styles.confirmModalButtonDeleteText}>Delete</Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Delete Payment Confirmation Modal */}
            <Modal
                visible={showDeletePaymentModal}
                animationType="fade"
                transparent={true}
                onRequestClose={() => setShowDeletePaymentModal(false)}
            >
                <View style={styles.confirmModalOverlay}>
                    <View style={styles.confirmModalContent}>
                        <MaterialIcons name="warning" size={48} color="#ef4444" />
                        <Text style={styles.confirmModalTitle}>Delete Payment Method?</Text>
                        <Text style={styles.confirmModalText}>
                            Are you sure you want to delete this payment method? This action cannot be undone.
                        </Text>
                        {selectedPayment?.isDefault && paymentMethods.length > 1 && (
                            <Text style={styles.confirmModalWarning}>
                                This is your default payment method. Another method will be set as default.
                            </Text>
                        )}
                        <View style={styles.confirmModalButtons}>
                            <TouchableOpacity
                                style={[styles.confirmModalButton, styles.confirmModalButtonCancel]}
                                onPress={() => setShowDeletePaymentModal(false)}
                                disabled={loading}
                            >
                                <Text style={styles.confirmModalButtonCancelText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.confirmModalButton, styles.confirmModalButtonDelete]}
                                onPress={deletePayment}
                                disabled={loading}
                            >
                                {loading ? (
                                    <ActivityIndicator color="white" />
                                ) : (
                                    <Text style={styles.confirmModalButtonDeleteText}>Delete</Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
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
    },
    topAppBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingTop: 8,
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255, 255, 255, 0.1)',
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    appBarTitle: {
        color: 'white',
        fontSize: 18,
        fontWeight: '700',
        flex: 1,
        textAlign: 'center',
    },
    editButton: {
        paddingHorizontal: 16,
        paddingVertical: 8,
    },
    editButtonText: {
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
        paddingBottom: 32,
    },
    profileHeader: {
        alignItems: 'center',
        marginBottom: 32,
    },
    avatarContainer: {
        position: 'relative',
        marginBottom: 16,
    },
    avatar: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: '#ec7f13',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 4,
        borderColor: '#2C241B',
    },
    avatarText: {
        color: 'white',
        fontSize: 36,
        fontWeight: '700',
    },
    cameraIcon: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#ec7f13',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#2C241B',
    },
    userName: {
        color: 'white',
        fontSize: 24,
        fontWeight: '700',
        marginBottom: 4,
    },
    userEmail: {
        color: '#9ca3af',
        fontSize: 16,
        marginBottom: 4,
    },
    userRole: {
        color: '#ec7f13',
        fontSize: 14,
        fontWeight: '600',
        backgroundColor: 'rgba(236, 127, 19, 0.1)',
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 12,
    },
    section: {
        backgroundColor: '#2C241B',
        borderRadius: 16,
        padding: 20,
        marginBottom: 16,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    sectionTitle: {
        color: 'white',
        fontSize: 18,
        fontWeight: '700',
        marginBottom: 16,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255, 255, 255, 0.1)',
    },
    infoLabel: {
        color: '#9ca3af',
        fontSize: 14,
        fontWeight: '600',
        marginLeft: 12,
        width: 80,
    },
    infoValue: {
        color: 'white',
        fontSize: 14,
        fontWeight: '400',
        flex: 1,
        marginLeft: 12,
    },
    inputRow: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 16,
    },
    inputContainer: {
        flex: 1,
    },
    inputLabel: {
        color: '#9ca3af',
        fontSize: 12,
        fontWeight: '600',
        marginBottom: 8,
        marginLeft: 4,
    },
    textInput: {
        backgroundColor: '#1a1919',
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 12,
        color: 'white',
        fontSize: 14,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    addressCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1a1919',
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
    },
    addressIcon: {
        width: 40,
        height: 40,
        borderRadius: 8,
        backgroundColor: 'rgba(236, 127, 19, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    addressContent: {
        flex: 1,
    },
    addressHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 4,
    },
    addressLabel: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
        marginRight: 8,
    },
    addressText: {
        color: '#9ca3af',
        fontSize: 14,
    },
    addressActions: {
        flexDirection: 'row',
        gap: 8,
    },
    actionButton: {
        width: 36,
        height: 36,
        borderRadius: 8,
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    paymentCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1a1919',
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
    },
    paymentIcon: {
        width: 40,
        height: 40,
        borderRadius: 8,
        backgroundColor: 'rgba(236, 127, 19, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    paymentContent: {
        flex: 1,
    },
    paymentHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 4,
    },
    paymentType: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
        marginRight: 8,
    },
    paymentExpiry: {
        color: '#9ca3af',
        fontSize: 14,
    },
    cardholderName: {
        color: '#9ca3af',
        fontSize: 12,
        fontStyle: 'italic',
        marginTop: 2,
    },
    paymentActions: {
        flexDirection: 'row',
        gap: 8,
    },
    defaultBadge: {
        backgroundColor: 'rgba(236, 127, 19, 0.15)',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: 'rgba(236, 127, 19, 0.3)',
    },
    defaultBadgeText: {
        color: '#ec7f13',
        fontSize: 11,
        fontWeight: '700',
        textTransform: 'uppercase',
    },
    emptyState: {
        alignItems: 'center',
        padding: 32,
    },
    emptyStateText: {
        color: '#9ca3af',
        fontSize: 16,
        fontWeight: '600',
        marginTop: 16,
        marginBottom: 4,
    },
    emptyStateSubtext: {
        color: '#666',
        fontSize: 14,
        textAlign: 'center',
    },
    settingItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255, 255, 255, 0.1)',
    },
    settingIcon: {
        width: 32,
        height: 32,
        borderRadius: 8,
        backgroundColor: 'rgba(236, 127, 19, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    settingText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '400',
        flex: 1,
    },
    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        borderRadius: 12,
        padding: 16,
        marginTop: 24,
        marginBottom: 32,
    },
    logoutText: {
        color: '#ef4444',
        fontSize: 16,
        fontWeight: '600',
        marginLeft: 8,
    },
    saveButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#ec7f13',
        borderRadius: 12,
        padding: 16,
        marginTop: 16,
        shadowColor: '#ec7f13',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.2,
        shadowRadius: 16,
        elevation: 8,
        gap: 8,
    },
    saveButtonDisabled: {
        opacity: 0.7,
    },
    saveButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '700',
    },
    bottomSpacer: {
        height: 32,
    },
    // Modal Styles
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#2C241B',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        maxHeight: '80%',
    },
    modalHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255, 255, 255, 0.1)',
    },
    modalTitle: {
        color: 'white',
        fontSize: 20,
        fontWeight: '700',
    },
    modalScroll: {
        padding: 20,
    },
    modalInputGroup: {
        marginBottom: 20,
    },
    modalInputRow: {
        flexDirection: 'row',
        marginBottom: 20,
    },
    modalLabel: {
        color: '#9ca3af',
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 8,
    },
    modalTextInput: {
        backgroundColor: '#1a1919',
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 12,
        color: 'white',
        fontSize: 16,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    labelButtons: {
        flexDirection: 'row',
        gap: 8,
    },
    labelButton: {
        flex: 1,
        paddingVertical: 10,
        borderRadius: 8,
        backgroundColor: '#1a1919',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    labelButtonActive: {
        backgroundColor: '#ec7f13',
        borderColor: '#ec7f13',
    },
    labelButtonText: {
        color: '#9ca3af',
        fontSize: 14,
        fontWeight: '600',
    },
    labelButtonTextActive: {
        color: 'white',
    },
    provinceButtons: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    provinceButton: {
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 8,
        backgroundColor: '#1a1919',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    provinceButtonActive: {
        backgroundColor: '#ec7f13',
        borderColor: '#ec7f13',
    },
    provinceButtonText: {
        color: '#9ca3af',
        fontSize: 12,
        fontWeight: '600',
    },
    provinceButtonTextActive: {
        color: 'white',
    },
    paymentTypeButtons: {
        flexDirection: 'row',
        gap: 8,
    },
    paymentTypeButton: {
        flex: 1,
        paddingVertical: 10,
        borderRadius: 8,
        backgroundColor: '#1a1919',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    paymentTypeButtonActive: {
        backgroundColor: '#ec7f13',
        borderColor: '#ec7f13',
    },
    paymentTypeButtonText: {
        color: '#9ca3af',
        fontSize: 14,
        fontWeight: '600',
    },
    paymentTypeButtonTextActive: {
        color: 'white',
    },
    switchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    switchLabel: {
        color: 'white',
        fontSize: 16,
        fontWeight: '400',
    },
    modalFooter: {
        flexDirection: 'row',
        padding: 20,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255, 255, 255, 0.1)',
        gap: 12,
    },
    modalButton: {
        flex: 1,
        paddingVertical: 14,
        borderRadius: 8,
        alignItems: 'center',
    },
    modalButtonPrimary: {
        backgroundColor: '#ec7f13',
    },
    modalButtonSecondary: {
        backgroundColor: '#1a1919',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    modalButtonPrimaryText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '700',
    },
    modalButtonSecondaryText: {
        color: '#9ca3af',
        fontSize: 16,
        fontWeight: '600',
    },
    // Confirmation Modal
    confirmModalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    confirmModalContent: {
        backgroundColor: '#2C241B',
        borderRadius: 16,
        padding: 24,
        alignItems: 'center',
        width: '100%',
        maxWidth: 400,
    },
    confirmModalTitle: {
        color: 'white',
        fontSize: 20,
        fontWeight: '700',
        marginTop: 16,
        marginBottom: 8,
    },
    confirmModalText: {
        color: '#9ca3af',
        fontSize: 16,
        textAlign: 'center',
        marginBottom: 16,
        lineHeight: 24,
    },
    confirmModalWarning: {
        color: '#ec7f13',
        fontSize: 14,
        textAlign: 'center',
        marginBottom: 24,
        fontStyle: 'italic',
    },
    confirmModalButtons: {
        flexDirection: 'row',
        gap: 12,
        width: '100%',
    },
    confirmModalButton: {
        flex: 1,
        paddingVertical: 14,
        borderRadius: 8,
        alignItems: 'center',
    },
    confirmModalButtonCancel: {
        backgroundColor: '#1a1919',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    confirmModalButtonDelete: {
        backgroundColor: '#ef4444',
    },
    confirmModalButtonCancelText: {
        color: '#9ca3af',
        fontSize: 16,
        fontWeight: '600',
    },
    confirmModalButtonDeleteText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '700',
    },
});