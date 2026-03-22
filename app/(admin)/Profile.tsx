// File: app/(admin)/Profile.tsx
import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    SafeAreaView,
    Image,
    Alert,
    Platform,
    TextInput,
    Modal,
    ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { COLORS } from '../../src/validation/color';
import { useAuthContext } from '../../src/context/AuthContext';

export default function ProfileScreen() {
    const router = useRouter();
    const { user, logout, updateProfile } = useAuthContext();
    const [loading, setLoading] = useState(false);
    const [editing, setEditing] = useState(false);
    const [showChangePassword, setShowChangePassword] = useState(false);
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    // Use displayName instead of name, and add firstName/lastName
    const [profile, setProfile] = useState({
        displayName: '',
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        bio: '', // Note: bio doesn't exist in User interface
    });

    useEffect(() => {
        if (user) {
            setProfile({
                displayName: user.displayName || `${user.firstName} ${user.lastName}`,
                firstName: user.firstName || '',
                lastName: user.lastName || '',
                email: user.email || '',
                phone: user.phone || '',
                bio: '', // bio doesn't exist in User, you might need to add it or remove
            });
        }
    }, [user]);

    const pickImage = async () => {
        try {
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [1, 1],
                quality: 1,
            });

            if (!result.canceled) {
                // TODO: Upload image to server and update profile
                Alert.alert('Success', 'Image selected successfully. Update profile to save.');
            }
        } catch (error) {
            Alert.alert('Error', 'Failed to pick image');
        }
    };

    const handleSaveProfile = async () => {
        if (!profile.displayName.trim()) {
            Alert.alert('Error', 'Please enter your display name');
            return;
        }

        try {
            setLoading(true);
            // Prepare data according to User interface
            const updateData = {
                displayName: profile.displayName,
                firstName: profile.firstName,
                lastName: profile.lastName,
                phone: profile.phone,
                // Note: bio is not in User interface, so we can't send it
                // If you need bio, you'll need to add it to the User interface
            };
            await updateProfile(updateData);
            setEditing(false);
            Alert.alert('Success', 'Profile updated successfully');
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Failed to update profile');
        } finally {
            setLoading(false);
        }
    };

    const handleChangePassword = async () => {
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
            // TODO: Implement password change logic with your backend
            // Example: await changePassword(currentPassword, newPassword);
            Alert.alert('Success', 'Password updated successfully');
            setShowChangePassword(false);
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Failed to change password');
        } finally {
            setLoading(false);
        }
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
                        await logout();
                        router.replace('/(auth)/LoginScreen');
                    }
                }
            ]
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Header - No back button for tabs */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>My Profile</Text>
                <TouchableOpacity onPress={() => setEditing(!editing)}>
                    <Text style={styles.editButton}>
                        {editing ? 'Cancel' : 'Edit'}
                    </Text>
                </TouchableOpacity>
            </View>

            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                {/* Profile Info */}
                <View style={styles.profileSection}>
                    <TouchableOpacity onPress={pickImage} disabled={!editing}>
                        <Image
                            source={{ uri: user?.photoURL || 'https://via.placeholder.com/150' }}
                            style={styles.avatar}
                        />
                        {editing && (
                            <View style={styles.editAvatarOverlay}>
                                <MaterialIcons name="edit" size={24} color="white" />
                            </View>
                        )}
                    </TouchableOpacity>
                    <Text style={styles.profileName}>
                        {user?.displayName || `${user?.firstName} ${user?.lastName}` || 'Admin User'}
                    </Text>
                    <Text style={styles.profileRole}>
                        {user?.role === 'admin' ? 'Administrator' :
                            user?.role === 'staff' ? 'Staff Member' : 'Customer'}
                    </Text>
                </View>

                {/* Profile Form */}
                <View style={styles.formSection}>
                    <View style={styles.formGroup}>
                        <Text style={styles.label}>Display Name</Text>
                        {editing ? (
                            <TextInput
                                style={styles.input}
                                value={profile.displayName}
                                onChangeText={(text) => setProfile({ ...profile, displayName: text })}
                                placeholder="Enter your display name"
                                placeholderTextColor={COLORS.text.placeholder}
                            />
                        ) : (
                            <Text style={styles.value}>{profile.displayName}</Text>
                        )}
                    </View>

                    <View style={styles.formGroup}>
                        <Text style={styles.label}>First Name</Text>
                        {editing ? (
                            <TextInput
                                style={styles.input}
                                value={profile.firstName}
                                onChangeText={(text) => setProfile({ ...profile, firstName: text })}
                                placeholder="Enter your first name"
                                placeholderTextColor={COLORS.text.placeholder}
                            />
                        ) : (
                            <Text style={styles.value}>{profile.firstName}</Text>
                        )}
                    </View>

                    <View style={styles.formGroup}>
                        <Text style={styles.label}>Last Name</Text>
                        {editing ? (
                            <TextInput
                                style={styles.input}
                                value={profile.lastName}
                                onChangeText={(text) => setProfile({ ...profile, lastName: text })}
                                placeholder="Enter your last name"
                                placeholderTextColor={COLORS.text.placeholder}
                            />
                        ) : (
                            <Text style={styles.value}>{profile.lastName}</Text>
                        )}
                    </View>

                    <View style={styles.formGroup}>
                        <Text style={styles.label}>Email</Text>
                        {editing ? (
                            <TextInput
                                style={styles.input}
                                value={profile.email}
                                onChangeText={(text) => setProfile({ ...profile, email: text })}
                                keyboardType="email-address"
                                placeholder="Enter your email"
                                placeholderTextColor={COLORS.text.placeholder}
                                editable={false} // Email usually can't be changed
                            />
                        ) : (
                            <Text style={styles.value}>{profile.email}</Text>
                        )}
                    </View>

                    <View style={styles.formGroup}>
                        <Text style={styles.label}>Phone</Text>
                        {editing ? (
                            <TextInput
                                style={styles.input}
                                value={profile.phone}
                                onChangeText={(text) => setProfile({ ...profile, phone: text })}
                                keyboardType="phone-pad"
                                placeholder="Enter your phone number"
                                placeholderTextColor={COLORS.text.placeholder}
                            />
                        ) : (
                            <Text style={styles.value}>{profile.phone}</Text>
                        )}
                    </View>

                    {/* Remove bio field since it doesn't exist in User interface */}
                    {/* <View style={styles.formGroup}>
                        <Text style={styles.label}>Bio</Text>
                        {editing ? (
                            <TextInput
                                style={[styles.input, { height: 80, textAlignVertical: 'top' }]}
                                value={profile.bio}
                                onChangeText={(text) => setProfile({ ...profile, bio: text })}
                                placeholder="Tell us about yourself"
                                placeholderTextColor={COLORS.text.placeholder}
                                multiline
                                numberOfLines={3}
                            />
                        ) : (
                            <Text style={styles.value}>{profile.bio || 'No bio provided'}</Text>
                        )}
                    </View> */}

                    {editing && (
                        <TouchableOpacity
                            style={[styles.saveButton, loading && styles.disabledButton]}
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
                </View>

                {/* Security Options */}
                <TouchableOpacity
                    style={styles.optionCard}
                    onPress={() => setShowChangePassword(true)}
                >
                    <MaterialIcons name="lock" size={24} color={COLORS.primary.orange} />
                    <View style={styles.optionContent}>
                        <Text style={styles.optionTitle}>Change Password</Text>
                        <Text style={styles.optionDescription}>Update your login password</Text>
                    </View>
                    <MaterialIcons name="chevron-right" size={24} color={COLORS.text.secondary} />
                </TouchableOpacity>

                <TouchableOpacity style={styles.optionCard}>
                    <MaterialIcons name="security" size={24} color={COLORS.primary.orange} />
                    <View style={styles.optionContent}>
                        <Text style={styles.optionTitle}>Security Settings</Text>
                        <Text style={styles.optionDescription}>Manage 2FA, biometrics, etc.</Text>
                    </View>
                    <MaterialIcons name="chevron-right" size={24} color={COLORS.text.secondary} />
                </TouchableOpacity>

                {/* Logout Button */}
                <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                    <MaterialIcons name="logout" size={24} color={COLORS.state.error} />
                    <Text style={styles.logoutText}>Logout</Text>
                </TouchableOpacity>
            </ScrollView>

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
                                <MaterialIcons name="close" size={24} color={COLORS.text.primary} />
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
                                    placeholderTextColor={COLORS.text.placeholder}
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
                                    placeholderTextColor={COLORS.text.placeholder}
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
                                    placeholderTextColor={COLORS.text.placeholder}
                                    secureTextEntry
                                />
                            </View>

                            <Text style={styles.passwordHint}>
                                • Password must be at least 6 characters{'\n'}
                                • Include uppercase and lowercase letters{'\n'}
                                • Include numbers for better security
                            </Text>

                            <TouchableOpacity
                                style={[styles.passwordButton, loading && styles.disabledButton]}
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
        backgroundColor: COLORS.neutral.background,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingTop: Platform.OS === 'ios' ? 60 : 40,
        paddingBottom: 20,
        backgroundColor: COLORS.neutral.background,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.neutral.border,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: COLORS.text.primary,
    },
    editButton: {
        color: COLORS.primary.orange,
        fontSize: 16,
        fontWeight: '600',
    },
    scrollView: {
        flex: 1,
        paddingHorizontal: 20,
    },
    profileSection: {
        alignItems: 'center',
        marginVertical: 24,
    },
    avatar: {
        width: 120,
        height: 120,
        borderRadius: 60,
        marginBottom: 16,
        borderWidth: 3,
        borderColor: COLORS.primary.orange,
        backgroundColor: COLORS.neutral.surfaceLight,
    },
    editAvatarOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.6)',
        borderRadius: 60,
        justifyContent: 'center',
        alignItems: 'center',
    },
    profileName: {
        fontSize: 24,
        fontWeight: '700',
        color: COLORS.text.primary,
        marginBottom: 4,
    },
    profileRole: {
        fontSize: 16,
        color: COLORS.primary.orange,
        fontWeight: '600',
    },
    formSection: {
        backgroundColor: COLORS.neutral.surface,
        borderRadius: 16,
        padding: 20,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: COLORS.neutral.border,
    },
    formGroup: {
        marginBottom: 16,
    },
    label: {
        fontSize: 14,
        color: COLORS.text.secondary,
        fontWeight: '500',
        marginBottom: 8,
    },
    value: {
        fontSize: 16,
        color: COLORS.text.primary,
        fontWeight: '500',
    },
    input: {
        backgroundColor: COLORS.neutral.surface,
        borderRadius: 12,
        padding: 14,
        color: COLORS.text.primary,
        fontSize: 16,
        borderWidth: 1,
        borderColor: COLORS.neutral.border,
    },
    saveButton: {
        backgroundColor: COLORS.primary.orange,
        borderRadius: 12,
        padding: 16,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        marginTop: 16,
    },
    disabledButton: {
        opacity: 0.6,
    },
    saveButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
    optionCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.neutral.surface,
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: COLORS.neutral.border,
    },
    optionContent: {
        flex: 1,
        marginLeft: 12,
    },
    optionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: COLORS.text.primary,
        marginBottom: 2,
    },
    optionDescription: {
        fontSize: 14,
        color: COLORS.text.secondary,
    },
    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        borderRadius: 12,
        padding: 16,
        marginTop: 16,
        marginBottom: 40,
        gap: 8,
    },
    logoutText: {
        color: COLORS.state.error,
        fontSize: 16,
        fontWeight: '600',
    },
    // Modal Styles
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: COLORS.neutral.background,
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
        borderBottomColor: COLORS.neutral.border,
    },
    modalTitle: {
        color: COLORS.text.primary,
        fontSize: 20,
        fontWeight: '700',
    },
    passwordForm: {
        padding: 20,
    },
    inputGroup: {
        marginBottom: 16,
    },
    inputLabel: {
        color: COLORS.text.primary,
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 8,
    },
    passwordInput: {
        backgroundColor: COLORS.neutral.surface,
        borderRadius: 12,
        padding: 16,
        color: COLORS.text.primary,
        fontSize: 16,
        borderWidth: 1,
        borderColor: COLORS.neutral.border,
    },
    passwordHint: {
        color: COLORS.text.secondary,
        fontSize: 12,
        lineHeight: 18,
        marginBottom: 20,
    },
    passwordButton: {
        backgroundColor: COLORS.primary.orange,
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
    modalCloseButton: {
        backgroundColor: COLORS.neutral.surface,
        margin: 20,
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    modalCloseText: {
        color: COLORS.text.primary,
        fontSize: 16,
        fontWeight: '600',
    },
});