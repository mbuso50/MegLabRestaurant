import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    SafeAreaView,
    Image,
    Dimensions,
    Alert,
    Platform,
    TextInput,
    Modal,
    Switch,
    ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../src/context/AuthContext';
import { MaterialIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../../src/config/firebase';
import { updateProfile, updateEmail, updatePassword, reauthenticateWithCredential, EmailAuthProvider } from 'firebase/auth';

const { width } = Dimensions.get('window');

interface ProfileInfo {
    displayName: string;
    email: string;
    phone: string;
    role: string;
    restaurant: string;
    location: string;
    bio: string;
    joinDate: string;
    totalOrders: number;
    avgRating: number;
}

interface SecuritySetting {
    id: string;
    title: string;
    description: string;
    enabled: boolean;
    icon: string;
}

export default function ProfileScreen() {
    const router = useRouter();
    const { user, userData, logout } = useAuth();
    const [profile, setProfile] = useState<ProfileInfo>({
        displayName: '',
        email: '',
        phone: '',
        role: 'Administrator',
        restaurant: 'Mzanzi Braai House',
        location: 'Johannesburg, SA',
        bio: 'Managing South Africa\'s finest braai restaurant. Passionate about authentic flavors and excellent service.',
        joinDate: '2024-01-15',
        totalOrders: 1247,
        avgRating: 4.8
    });
    const [editing, setEditing] = useState(false);
    const [loading, setLoading] = useState(false);
    const [uploadingImage, setUploadingImage] = useState(false);
    const [showSecurity, setShowSecurity] = useState(false);
    const [showChangePassword, setShowChangePassword] = useState(false);
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [securitySettings, setSecuritySettings] = useState<SecuritySetting[]>([
        { id: '1', title: 'Two-Factor Authentication', description: 'Add extra security to your account', enabled: true, icon: 'lock' },
        { id: '2', title: 'Login Notifications', description: 'Get alerts for new logins', enabled: true, icon: 'notifications-active' },
        { id: '3', title: 'Biometric Login', description: 'Use fingerprint or face ID', enabled: Platform.OS === 'ios', icon: 'fingerprint' },
        { id: '4', title: 'Auto-Logout', description: 'Logout after 30 minutes of inactivity', enabled: false, icon: 'timer' },
        { id: '5', title: 'Session Management', description: 'Manage active sessions', enabled: true, icon: 'devices' },
    ]);

    useEffect(() => {
        if (userData && user) {
            setProfile(prev => ({
                ...prev,
                displayName: userData.displayName || '',
                email: user.email || '',
                phone: userData.phoneNumber || '+27 12 345 6789',
            }));
        }
    }, [userData, user]);

    const pickImage = async () => {
        try {
            const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

            if (!permissionResult.granted) {
                Alert.alert('Permission required', 'Please allow access to your photo library');
                return;
            }

            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.8,
            });

            if (!result.canceled && result.assets[0].uri) {
                await uploadProfileImage(result.assets[0].uri);
            }
        } catch (error) {
            console.error('Error picking image:', error);
            Alert.alert('Error', 'Failed to pick image');
        }
    };

    const uploadProfileImage = async (uri: string) => {
        try {
            if (!user) {
                Alert.alert('Error', 'User not authenticated');
                return;
            }

            setUploadingImage(true);

            const response = await fetch(uri);
            const blob = await response.blob();

            const storage = getStorage();
            const storageRef = ref(storage, `profile-images/${user.uid}`);

            await uploadBytes(storageRef, blob);
            const downloadURL = await getDownloadURL(storageRef);

            // Update Firebase Auth profile
            await updateProfile(user, {
                photoURL: downloadURL
            });

            // Update Firestore user document
            const userRef = doc(db, 'users', user.uid);
            await updateDoc(userRef, {
                photoURL: downloadURL,
                updatedAt: new Date()
            });

            Alert.alert('Success', 'Profile picture updated!');
        } catch (error) {
            console.error('Error uploading image:', error);
            Alert.alert('Error', 'Failed to upload profile picture');
        } finally {
            setUploadingImage(false);
        }
    };

    const handleSaveProfile = async () => {
        if (!user) {
            Alert.alert('Error', 'User not authenticated');
            return;
        }

        if (!profile.displayName.trim()) {
            Alert.alert('Error', 'Please enter your name');
            return;
        }

        try {
            setLoading(true);

            // Update Firebase Auth
            await updateProfile(user, {
                displayName: profile.displayName
            });

            // Update Firestore
            const userRef = doc(db, 'users', user.uid);
            await updateDoc(userRef, {
                displayName: profile.displayName,
                phoneNumber: profile.phone,
                updatedAt: new Date()
            });

            if (profile.email !== user.email) {
                try {
                    await updateEmail(user, profile.email);
                } catch (emailError: any) {
                    if (emailError.code === 'auth/requires-recent-login') {
                        Alert.alert(
                            'Re-authentication Required',
                            'Please login again to change your email',
                            [
                                { text: 'Cancel', style: 'cancel' },
                                { text: 'Login Again', onPress: () => logout() }
                            ]
                        );
                        return;
                    }
                    throw emailError;
                }
            }

            setEditing(false);
            Alert.alert('Success', 'Profile updated successfully!');
        } catch (error: any) {
            console.error('Error updating profile:', error);
            Alert.alert('Error', error.message || 'Failed to update profile');
        } finally {
            setLoading(false);
        }
    };

    const handleChangePassword = async () => {
        if (!user || !user.email) {
            Alert.alert('Error', 'User not authenticated');
            return;
        }

        if (!currentPassword || !newPassword || !confirmPassword) {
            Alert.alert('Error', 'Please fill in all password fields');
            return;
        }

        if (newPassword !== confirmPassword) {
            Alert.alert('Error', 'New passwords do not match');
            return;
        }

        if (newPassword.length < 6) {
            Alert.alert('Error', 'Password must be at least 6 characters');
            return;
        }

        try {
            setLoading(true);

            // Re-authenticate user
            const credential = EmailAuthProvider.credential(
                user.email,
                currentPassword
            );

            await reauthenticateWithCredential(user, credential);

            // Update password
            await updatePassword(user, newPassword);

            Alert.alert('Success', 'Password updated successfully!');
            setShowChangePassword(false);
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
        } catch (error: any) {
            console.error('Error changing password:', error);

            if (error.code === 'auth/wrong-password') {
                Alert.alert('Error', 'Current password is incorrect');
            } else if (error.code === 'auth/weak-password') {
                Alert.alert('Error', 'Password is too weak');
            } else {
                Alert.alert('Error', error.message || 'Failed to change password');
            }
        } finally {
            setLoading(false);
        }
    };

    const toggleSecuritySetting = (id: string) => {
        setSecuritySettings(prev => prev.map(setting =>
            setting.id === id ? { ...setting, enabled: !setting.enabled } : setting
        ));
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
                            router.replace('/(auth)/LoginScreen');
                        } catch (error) {
                            Alert.alert('Error', 'Failed to logout');
                        }
                    }
                }
            ]
        );
    };

    const getJoinDuration = () => {
        const joinDate = new Date(profile.joinDate);
        const today = new Date();
        const diffTime = Math.abs(today.getTime() - joinDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays < 30) return `${diffDays} days`;
        if (diffDays < 365) return `${Math.floor(diffDays / 30)} months`;
        return `${Math.floor(diffDays / 365)} years`;
    };

    const renderStatCard = (title: string, value: any, icon: string, color: string) => (
        <View style={[styles.statCard, { backgroundColor: '#2A221B', borderColor: 'rgba(255,255,255,0.05)' }]}>
            <View style={[styles.statIcon, { backgroundColor: `${color}20` }]}>
                <MaterialIcons name={icon as any} size={24} color={color} />
            </View>
            <Text style={styles.statValue}>{value}</Text>
            <Text style={styles.statTitle}>{title}</Text>
        </View>
    );

    // Early return if no user
    if (!user) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() => router.back()}
                    >
                        <MaterialIcons name="arrow-back" size={24} color="white" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>My Profile</Text>
                    <View style={{ width: 70 }} /> {/* Spacer for alignment */}
                </View>
                <View style={styles.notLoggedIn}>
                    <MaterialIcons name="error-outline" size={64} color="#ef4444" />
                    <Text style={styles.notLoggedInText}>Not authenticated</Text>
                    <TouchableOpacity
                        style={styles.loginButton}
                        onPress={() => router.replace('/(auth)/LoginScreen')}
                    >
                        <Text style={styles.loginButtonText}>Go to Login</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => router.back()}
                >
                    <MaterialIcons name="arrow-back" size={24} color="white" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>My Profile</Text>
                <TouchableOpacity
                    style={styles.editButton}
                    onPress={() => setEditing(!editing)}
                >
                    <MaterialIcons
                        name={editing ? 'close' : 'edit'}
                        size={20}
                        color="white"
                    />
                    <Text style={styles.editButtonText}>
                        {editing ? 'Cancel' : 'Edit'}
                    </Text>
                </TouchableOpacity>
            </View>

            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                {/* Profile Header */}
                <View style={styles.profileHeader}>
                    <View style={styles.avatarContainer}>
                        <Image
                            source={{
                                uri: userData?.photoURL || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=500'
                            }}
                            style={styles.avatar}
                        />
                        {uploadingImage ? (
                            <ActivityIndicator style={styles.uploadOverlay} color="#ec7f13" />
                        ) : (
                            <TouchableOpacity
                                style={styles.cameraButton}
                                onPress={pickImage}
                                disabled={!editing}
                            >
                                <MaterialIcons name="camera-alt" size={20} color="white" />
                            </TouchableOpacity>
                        )}
                    </View>

                    <View style={styles.profileInfo}>
                        {editing ? (
                            <TextInput
                                style={styles.nameInput}
                                value={profile.displayName}
                                onChangeText={(text) => setProfile(prev => ({ ...prev, displayName: text }))}
                                placeholder="Your Name"
                                placeholderTextColor="#b9ab9d"
                            />
                        ) : (
                            <Text style={styles.profileName}>{profile.displayName || 'Admin User'}</Text>
                        )}
                        <Text style={styles.profileRole}>{profile.role}</Text>
                        <Text style={styles.profileRestaurant}>{profile.restaurant}</Text>

                        <View style={styles.ratingContainer}>
                            <MaterialIcons name="star" size={16} color="#f59e0b" />
                            <Text style={styles.ratingText}>{profile.avgRating}</Text>
                            <Text style={styles.ratingSubtext}> • {getJoinDuration()} with us</Text>
                        </View>
                    </View>
                </View>

                {/* Quick Stats */}
                <View style={styles.statsSection}>
                    <Text style={styles.sectionTitle}>Your Impact</Text>
                    <View style={styles.statsGrid}>
                        {renderStatCard('Orders Managed', profile.totalOrders, 'receipt-long', '#ec7f13')}
                        {renderStatCard('Avg Rating', profile.avgRating, 'star', '#f59e0b')}
                        {renderStatCard('Active Sessions', '3', 'devices', '#3b82f6')}
                        {renderStatCard('Team Size', '12', 'groups', '#8b5cf6')}
                    </View>
                </View>

                {/* Profile Details */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Personal Information</Text>
                    <View style={styles.detailsList}>
                        <View style={styles.detailItem}>
                            <View style={styles.detailIcon}>
                                <MaterialIcons name="email" size={20} color="#b9ab9d" />
                            </View>
                            <View style={styles.detailContent}>
                                <Text style={styles.detailLabel}>Email Address</Text>
                                {editing ? (
                                    <TextInput
                                        style={styles.detailInput}
                                        value={profile.email}
                                        onChangeText={(text) => setProfile(prev => ({ ...prev, email: text }))}
                                        keyboardType="email-address"
                                        autoCapitalize="none"
                                    />
                                ) : (
                                    <Text style={styles.detailValue}>{profile.email}</Text>
                                )}
                            </View>
                        </View>

                        <View style={styles.detailItem}>
                            <View style={styles.detailIcon}>
                                <MaterialIcons name="phone" size={20} color="#b9ab9d" />
                            </View>
                            <View style={styles.detailContent}>
                                <Text style={styles.detailLabel}>Phone Number</Text>
                                {editing ? (
                                    <TextInput
                                        style={styles.detailInput}
                                        value={profile.phone}
                                        onChangeText={(text) => setProfile(prev => ({ ...prev, phone: text }))}
                                        keyboardType="phone-pad"
                                    />
                                ) : (
                                    <Text style={styles.detailValue}>{profile.phone}</Text>
                                )}
                            </View>
                        </View>

                        <View style={styles.detailItem}>
                            <View style={styles.detailIcon}>
                                <MaterialIcons name="location-on" size={20} color="#b9ab9d" />
                            </View>
                            <View style={styles.detailContent}>
                                <Text style={styles.detailLabel}>Location</Text>
                                <Text style={styles.detailValue}>{profile.location}</Text>
                            </View>
                        </View>

                        <View style={styles.detailItem}>
                            <View style={styles.detailIcon}>
                                <MaterialIcons name="calendar-today" size={20} color="#b9ab9d" />
                            </View>
                            <View style={styles.detailContent}>
                                <Text style={styles.detailLabel}>Member Since</Text>
                                <Text style={styles.detailValue}>
                                    {new Date(profile.joinDate).toLocaleDateString('en-ZA', {
                                        day: 'numeric',
                                        month: 'long',
                                        year: 'numeric'
                                    })}
                                </Text>
                            </View>
                        </View>

                        <View style={styles.detailItem}>
                            <View style={styles.detailIcon}>
                                <MaterialIcons name="description" size={20} color="#b9ab9d" />
                            </View>
                            <View style={styles.detailContent}>
                                <Text style={styles.detailLabel}>Bio</Text>
                                {editing ? (
                                    <TextInput
                                        style={[styles.detailInput, styles.bioInput]}
                                        value={profile.bio}
                                        onChangeText={(text) => setProfile(prev => ({ ...prev, bio: text }))}
                                        multiline
                                        numberOfLines={3}
                                    />
                                ) : (
                                    <Text style={styles.detailValue}>{profile.bio}</Text>
                                )}
                            </View>
                        </View>
                    </View>
                </View>

                {/* Security & Settings */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Security & Privacy</Text>
                        <TouchableOpacity onPress={() => setShowSecurity(true)}>
                            <Text style={styles.manageText}>Manage</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.securityGrid}>
                        <TouchableOpacity
                            style={styles.securityCard}
                            onPress={() => setShowChangePassword(true)}
                        >
                            <View style={[styles.securityIcon, { backgroundColor: 'rgba(239, 68, 68, 0.1)' }]}>
                                <MaterialIcons name="lock-reset" size={24} color="#ef4444" />
                            </View>
                            <Text style={styles.securityTitle}>Change Password</Text>
                            <Text style={styles.securityDescription}>Update your login password</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.securityCard}
                            onPress={() => setShowSecurity(true)}
                        >
                            <View style={[styles.securityIcon, { backgroundColor: 'rgba(59, 130, 246, 0.1)' }]}>
                                <MaterialIcons name="security" size={24} color="#3b82f6" />
                            </View>
                            <Text style={styles.securityTitle}>Security Settings</Text>
                            <Text style={styles.securityDescription}>2FA, biometrics, etc.</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.securityCard}
                            onPress={() => router.push('/(admin)/AdminDashboardScreen')}
                        >
                            <View style={[styles.securityIcon, { backgroundColor: 'rgba(139, 92, 246, 0.1)' }]}>
                                <MaterialIcons name="settings" size={24} color="#8b5cf6" />
                            </View>
                            <Text style={styles.securityTitle}>Preferences</Text>
                            <Text style={styles.securityDescription}>App settings & theme</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.securityCard}
                            onPress={() => Alert.alert('Coming Soon', 'Privacy settings will be available soon')}
                        >
                            <View style={[styles.securityIcon, { backgroundColor: 'rgba(16, 185, 129, 0.1)' }]}>
                                <MaterialIcons name="privacy-tip" size={24} color="#10b981" />
                            </View>
                            <Text style={styles.securityTitle}>Privacy</Text>
                            <Text style={styles.securityDescription}>Data & permissions</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Save Button (when editing) */}
                {editing && (
                    <TouchableOpacity
                        style={styles.saveButton}
                        onPress={handleSaveProfile}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="white" />
                        ) : (
                            <>
                                <MaterialIcons name="save" size={20} color="white" />
                                <Text style={styles.saveButtonText}>Save Changes</Text>
                            </>
                        )}
                    </TouchableOpacity>
                )}

                {/* Logout Button */}
                <TouchableOpacity
                    style={styles.logoutButton}
                    onPress={handleLogout}
                >
                    <MaterialIcons name="logout" size={20} color="white" />
                    <Text style={styles.logoutText}>Logout</Text>
                </TouchableOpacity>
            </ScrollView>

            {/* Security Settings Modal */}
            <Modal
                visible={showSecurity}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setShowSecurity(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Security Settings</Text>
                            <TouchableOpacity onPress={() => setShowSecurity(false)}>
                                <MaterialIcons name="close" size={24} color="white" />
                            </TouchableOpacity>
                        </View>

                        <ScrollView style={styles.securitySettingsList}>
                            {securitySettings.map((setting) => (
                                <View key={setting.id} style={styles.securitySettingItem}>
                                    <View style={styles.securitySettingInfo}>
                                        <View style={styles.securitySettingHeader}>
                                            <MaterialIcons name={setting.icon as any} size={20} color="#ec7f13" />
                                            <Text style={styles.securitySettingTitle}>{setting.title}</Text>
                                        </View>
                                        <Text style={styles.securitySettingDescription}>{setting.description}</Text>
                                    </View>
                                    <Switch
                                        value={setting.enabled}
                                        onValueChange={() => toggleSecuritySetting(setting.id)}
                                        trackColor={{ false: '#64748b', true: '#ec7f13' }}
                                        thumbColor={setting.enabled ? '#fff' : '#f4f3f4'}
                                    />
                                </View>
                            ))}
                        </ScrollView>

                        <View style={styles.modalSection}>
                            <Text style={styles.sectionTitle}>Active Sessions</Text>
                            <View style={styles.sessionList}>
                                <View style={styles.sessionItem}>
                                    <MaterialIcons name="smartphone" size={20} color="#b9ab9d" />
                                    <View style={styles.sessionInfo}>
                                        <Text style={styles.sessionDevice}>iPhone 14 Pro</Text>
                                        <Text style={styles.sessionTime}>Current session • Johannesburg</Text>
                                    </View>
                                    <TouchableOpacity style={styles.sessionAction}>
                                        <Text style={styles.sessionActionText}>Current</Text>
                                    </TouchableOpacity>
                                </View>
                                <View style={styles.sessionItem}>
                                    <MaterialIcons name="computer" size={20} color="#b9ab9d" />
                                    <View style={styles.sessionInfo}>
                                        <Text style={styles.sessionDevice}>MacBook Pro</Text>
                                        <Text style={styles.sessionTime}>2 hours ago • Cape Town</Text>
                                    </View>
                                    <TouchableOpacity style={[styles.sessionAction, styles.sessionActionSecondary]}>
                                        <Text style={styles.sessionActionText}>Revoke</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </View>

                        <TouchableOpacity
                            style={styles.modalCloseButton}
                            onPress={() => setShowSecurity(false)}
                        >
                            <Text style={styles.modalCloseText}>Done</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

            {/* Change Password Modal */}
            <Modal
                visible={showChangePassword}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setShowChangePassword(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Change Password</Text>
                            <TouchableOpacity onPress={() => setShowChangePassword(false)}>
                                <MaterialIcons name="close" size={24} color="white" />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.passwordForm}>
                            <View style={styles.inputGroup}>
                                <Text style={styles.inputLabel}>Current Password</Text>
                                <TextInput
                                    style={styles.passwordInput}
                                    value={currentPassword}
                                    onChangeText={setCurrentPassword}
                                    placeholder="Enter current password"
                                    placeholderTextColor="#666"
                                    secureTextEntry
                                />
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={styles.inputLabel}>New Password</Text>
                                <TextInput
                                    style={styles.passwordInput}
                                    value={newPassword}
                                    onChangeText={setNewPassword}
                                    placeholder="Enter new password"
                                    placeholderTextColor="#666"
                                    secureTextEntry
                                />
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={styles.inputLabel}>Confirm New Password</Text>
                                <TextInput
                                    style={styles.passwordInput}
                                    value={confirmPassword}
                                    onChangeText={setConfirmPassword}
                                    placeholder="Confirm new password"
                                    placeholderTextColor="#666"
                                    secureTextEntry
                                />
                            </View>

                            <Text style={styles.passwordHint}>
                                • Password must be at least 6 characters{'\n'}
                                • Include uppercase and lowercase letters{'\n'}
                                • Include numbers and special characters
                            </Text>

                            <TouchableOpacity
                                style={styles.passwordButton}
                                onPress={handleChangePassword}
                                disabled={loading}
                            >
                                {loading ? (
                                    <ActivityIndicator color="white" />
                                ) : (
                                    <>
                                        <MaterialIcons name="lock-reset" size={20} color="white" />
                                        <Text style={styles.passwordButtonText}>Update Password</Text>
                                    </>
                                )}
                            </TouchableOpacity>
                        </View>

                        <TouchableOpacity
                            style={styles.modalCloseButton}
                            onPress={() => setShowChangePassword(false)}
                        >
                            <Text style={styles.modalCloseText}>Cancel</Text>
                        </TouchableOpacity>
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
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingTop: Platform.OS === 'ios' ? 60 : 40,
        paddingBottom: 20,
        backgroundColor: '#221910',
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(236, 127, 19, 0.1)',
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#2A221B',
    },
    headerTitle: {
        color: 'white',
        fontSize: 20,
        fontWeight: '700',
    },
    editButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: '#2A221B',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 12,
    },
    editButtonText: {
        color: 'white',
        fontSize: 14,
        fontWeight: '600',
    },
    scrollView: {
        flex: 1,
        paddingHorizontal: 20,
    },
    profileHeader: {
        alignItems: 'center',
        marginTop: 20,
        marginBottom: 30,
    },
    avatarContainer: {
        position: 'relative',
        marginBottom: 16,
    },
    avatar: {
        width: 120,
        height: 120,
        borderRadius: 60,
        borderWidth: 4,
        borderColor: '#ec7f13',
    },
    cameraButton: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#ec7f13',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 3,
        borderColor: '#221910',
    },
    uploadOverlay: {
        position: 'absolute',
        width: '100%',
        height: '100%',
        borderRadius: 60,
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    profileInfo: {
        alignItems: 'center',
    },
    profileName: {
        color: 'white',
        fontSize: 24,
        fontWeight: '700',
        marginBottom: 4,
    },
    nameInput: {
        color: 'white',
        fontSize: 24,
        fontWeight: '700',
        textAlign: 'center',
        backgroundColor: '#2A221B',
        padding: 8,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: 'rgba(236, 127, 19, 0.3)',
        minWidth: 200,
    },
    profileRole: {
        color: '#ec7f13',
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 4,
    },
    profileRestaurant: {
        color: '#b9ab9d',
        fontSize: 14,
        marginBottom: 8,
    },
    ratingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    ratingText: {
        color: 'white',
        fontSize: 14,
        fontWeight: '600',
    },
    ratingSubtext: {
        color: '#b9ab9d',
        fontSize: 12,
    },
    statsSection: {
        marginBottom: 24,
    },
    section: {
        marginBottom: 24,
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
    },
    manageText: {
        color: '#ec7f13',
        fontSize: 14,
        fontWeight: '600',
    },
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
    },
    statCard: {
        width: (width - 64) / 2,
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        alignItems: 'center',
    },
    statIcon: {
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    statValue: {
        color: 'white',
        fontSize: 22,
        fontWeight: '800',
        marginBottom: 4,
    },
    statTitle: {
        color: '#b9ab9d',
        fontSize: 13,
        textAlign: 'center',
    },
    detailsList: {
        backgroundColor: '#2A221B',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.05)',
        overflow: 'hidden',
    },
    detailItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255,255,255,0.05)',
    },
    detailIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.05)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    detailContent: {
        flex: 1,
    },
    detailLabel: {
        color: '#b9ab9d',
        fontSize: 12,
        marginBottom: 4,
    },
    detailValue: {
        color: 'white',
        fontSize: 16,
        fontWeight: '500',
    },
    detailInput: {
        color: 'white',
        fontSize: 16,
        backgroundColor: 'rgba(0,0,0,0.2)',
        padding: 8,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: 'rgba(236, 127, 19, 0.3)',
    },
    bioInput: {
        height: 80,
        textAlignVertical: 'top',
    },
    securityGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
    },
    securityCard: {
        width: (width - 64) / 2,
        backgroundColor: '#2A221B',
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.05)',
        alignItems: 'center',
    },
    securityIcon: {
        width: 56,
        height: 56,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    securityTitle: {
        color: 'white',
        fontSize: 14,
        fontWeight: '700',
        textAlign: 'center',
        marginBottom: 4,
    },
    securityDescription: {
        color: '#b9ab9d',
        fontSize: 12,
        textAlign: 'center',
    },
    saveButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        backgroundColor: '#ec7f13',
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
    },
    saveButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
    },
    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        backgroundColor: '#dc2626',
        borderRadius: 12,
        padding: 16,
        marginBottom: 40,
    },
    logoutText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#221910',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        maxHeight: '90%',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255,255,255,0.1)',
    },
    modalTitle: {
        color: 'white',
        fontSize: 20,
        fontWeight: '700',
    },
    securitySettingsList: {
        maxHeight: 300,
    },
    securitySettingItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255,255,255,0.05)',
    },
    securitySettingInfo: {
        flex: 1,
        marginRight: 16,
    },
    securitySettingHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 4,
    },
    securitySettingTitle: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
    },
    securitySettingDescription: {
        color: '#b9ab9d',
        fontSize: 14,
        marginLeft: 32,
    },
    modalSection: {
        padding: 20,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255,255,255,0.1)',
    },
    sessionList: {
        gap: 12,
    },
    sessionItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        backgroundColor: '#2A221B',
        padding: 12,
        borderRadius: 12,
    },
    sessionInfo: {
        flex: 1,
    },
    sessionDevice: {
        color: 'white',
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 2,
    },
    sessionTime: {
        color: '#b9ab9d',
        fontSize: 12,
    },
    sessionAction: {
        backgroundColor: '#ec7f13',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
    },
    sessionActionSecondary: {
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: '#ef4444',
    },
    sessionActionText: {
        color: 'white',
        fontSize: 12,
        fontWeight: '600',
    },
    modalCloseButton: {
        backgroundColor: '#2A221B',
        margin: 20,
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    modalCloseText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
    },
    passwordForm: {
        padding: 20,
    },
    inputGroup: {
        marginBottom: 16,
    },
    inputLabel: {
        color: 'white',
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 8,
    },
    passwordInput: {
        backgroundColor: '#2A221B',
        borderRadius: 12,
        padding: 16,
        color: 'white',
        fontSize: 16,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
    },
    passwordHint: {
        color: '#b9ab9d',
        fontSize: 12,
        lineHeight: 18,
        marginBottom: 20,
    },
    passwordButton: {
        backgroundColor: '#ec7f13',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        padding: 16,
        borderRadius: 12,
    },
    passwordButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
    },
    notLoggedIn: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 40,
    },
    notLoggedInText: {
        color: 'white',
        fontSize: 18,
        fontWeight: '600',
        marginTop: 16,
        marginBottom: 24,
    },
    loginButton: {
        backgroundColor: '#ec7f13',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 8,
    },
    loginButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
    },
});