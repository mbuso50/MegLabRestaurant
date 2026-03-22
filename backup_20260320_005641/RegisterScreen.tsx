import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    ScrollView,
    SafeAreaView,
    StatusBar,
    KeyboardAvoidingView,
    Platform,
    Alert,
    ActivityIndicator,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuthContext } from '../../src/context/AuthContext';
import {
    validateRegister,
    RegisterData,
} from '../../src/validation/auth';

// Define Province type
type Province = string;

// Define RSA provinces
const RSA_PROVINCES = [
    'Eastern Cape',
    'Free State',
    'Gauteng',
    'KwaZulu-Natal',
    'Limpopo',
    'Mpumalanga',
    'North West',
    'Northern Cape',
    'Western Cape'
] as const;

// Define phone number formatter
const formatRsaPhoneNumber = (text: string): string => {
    // Remove all non-digit characters
    let numbers = text.replace(/\D/g, '');

    // If starts with 0, replace with +27
    if (numbers.startsWith('0')) {
        numbers = '27' + numbers.substring(1);
    }

    // Format: +27 XX XXX XXXX
    if (numbers.length <= 2) {
        return numbers;
    } else if (numbers.length <= 4) {
        return `+${numbers.substring(0, 2)} ${numbers.substring(2)}`;
    } else if (numbers.length <= 7) {
        return `+${numbers.substring(0, 2)} ${numbers.substring(2, 4)} ${numbers.substring(4)}`;
    } else {
        return `+${numbers.substring(0, 2)} ${numbers.substring(2, 4)} ${numbers.substring(4, 7)} ${numbers.substring(7, 11)}`;
    }
};

// Define extended RegisterFormData with address fields
interface RegisterFormData extends RegisterData {
    address?: string;
    suburb?: string;
    city?: string;
    province?: Province;
    postalCode?: string;
}

export default function RegisterScreen() {
    const router = useRouter();
    // TODO: Add register function to AuthContext or use ServiceFactory directly
    const { isLoading } = useAuthContext(); // register function not available yet

    const [formData, setFormData] = useState<Partial<RegisterFormData>>({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        address: '',
        suburb: '',
        city: '',
        province: undefined,
        postalCode: '',
        password: '',
        confirmPassword: '',
        acceptedTerms: false,
    });

    const [errors, setErrors] = useState<Partial<Record<keyof RegisterFormData, string>>>({});
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [localLoading, setLocalLoading] = useState(false);

    const handleBack = () => {
        router.back();
    };

    const handleInputChange = (field: keyof RegisterFormData, value: string | boolean) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));

        if (errors[field]) {
            setErrors(prev => ({
                ...prev,
                [field]: ''
            }));
        }
    };

    const handlePhoneChange = (text: string) => {
        const formatted = formatRsaPhoneNumber(text);
        handleInputChange('phone', formatted);
    };

    const handleSubmit = async () => {
        // Prepare data for validation (basic fields only for validation)
        const validationData: Partial<RegisterData> = {
            firstName: formData.firstName,
            lastName: formData.lastName,
            email: formData.email,
            phone: formData.phone,
            password: formData.password,
            confirmPassword: formData.confirmPassword,
            acceptedTerms: formData.acceptedTerms,
        };

        // Validate form
        const validation = validateRegister(validationData as RegisterData);

        if (!validation.isValid) {
            setErrors(validation.errors || {});

            if (validation.errors && Object.keys(validation.errors).length > 0) {
                const firstErrorKey = Object.keys(validation.errors)[0];
                const firstErrorMessage = validation.errors[firstErrorKey as keyof RegisterData];
                Alert.alert('Validation Error', firstErrorMessage);
            }
            return;
        }

        setLocalLoading(true);

        try {
            // For now, show a success message since register function is not available
            // TODO: Implement actual registration when AuthContext is updated
            Alert.alert(
                'Registration Feature',
                'Registration feature will be available soon. Please check back later.',
                [
                    {
                        text: 'OK',
                        onPress: () => {
                            // Navigate back or to login
                            router.back();
                        },
                    },
                ]
            );

            // Temporary: Uncomment this when AuthContext has register function
            /*
            const userData = await register({
                email: formData.email!,
                password: formData.password!,
                firstName: formData.firstName!,
                lastName: formData.lastName!,
                phone: formData.phone!,
                confirmPassword: formData.confirmPassword!,
                acceptedTerms: formData.acceptedTerms!,
            });

            Alert.alert(
                'Registration Successful',
                'Your account has been created successfully! Welcome to MegLab South Africa.',
                [
                    {
                        text: 'OK',
                        onPress: () => {
                            router.replace('/(user)/HomeScreen');
                        },
                    },
                ]
            );
            */

        } catch (error: any) {
            // Handle registration errors
            let errorMessage = 'Registration failed. Please try again.';

            // Handle specific Firebase auth errors
            switch (error.code) {
                case 'auth/email-already-in-use':
                    errorMessage = 'This email is already registered. Please use a different email or login.';
                    break;
                case 'auth/invalid-email':
                    errorMessage = 'Invalid email address format.';
                    break;
                case 'auth/weak-password':
                    errorMessage = 'Password is too weak. Please use a stronger password.';
                    break;
                case 'auth/network-request-failed':
                    errorMessage = 'Network error. Please check your internet connection.';
                    break;
                case 'auth/too-many-requests':
                    errorMessage = 'Too many registration attempts. Please try again later.';
                    break;
                default:
                    errorMessage = error.message || 'Registration failed. Please try again.';
            }

            Alert.alert('Registration Error', errorMessage);
        } finally {
            setLocalLoading(false);
        }
    };

    const handleLogin = () => {
        router.push('/(auth)/LoginScreen');
    };

    const getInputError = (field: keyof RegisterFormData): string => {
        return errors[field] || '';
    };

    const isProvinceSelected = (province: string): boolean => {
        return formData.province === province;
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#221910" />
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardView}
            >
                {/* Top App Bar */}
                <View style={styles.topAppBar}>
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={handleBack}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                        disabled={localLoading || isLoading}
                    >
                        <MaterialIcons name="arrow-back-ios-new" size={24} color="white" />
                    </TouchableOpacity>

                    <Text style={styles.appBarTitle}>MegLab SA</Text>

                    <View style={styles.appBarSpacer} />
                </View>

                <ScrollView
                    style={styles.scrollView}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.scrollContent}
                >
                    {/* Headline Section */}
                    <View style={styles.headerSection}>
                        <Text style={styles.headline}>Get Started</Text>
                        <Text style={styles.subtitle}>
                            Create your account to order delicious meals across South Africa.
                        </Text>
                        <View style={styles.saFlag}>
                            <Text style={styles.saFlagText}>🇿🇦</Text>
                        </View>
                    </View>

                    {/* Personal Information Section */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Personal Information</Text>

                        <View style={styles.inputRow}>
                            <View style={[styles.inputContainer, { flex: 1 }]}>
                                <Text style={styles.inputLabel}>First Name *</Text>
                                <View style={[
                                    styles.inputWrapper,
                                    getInputError('firstName') ? styles.inputError : null
                                ]}>
                                    <MaterialIcons
                                        name="person"
                                        size={20}
                                        color={formData.firstName ? '#ec7f13' : '#9ca3af'}
                                        style={styles.inputIcon}
                                    />
                                    <TextInput
                                        style={styles.textInput}
                                        placeholder="e.g., Thabo"
                                        placeholderTextColor="#6b7280"
                                        value={formData.firstName}
                                        onChangeText={(text) => handleInputChange('firstName', text)}
                                        autoCapitalize="words"
                                        editable={!localLoading && !isLoading}
                                    />
                                </View>
                                {getInputError('firstName') && (
                                    <Text style={styles.errorText}>{getInputError('firstName')}</Text>
                                )}
                            </View>

                            <View style={{ width: 12 }} />

                            <View style={[styles.inputContainer, { flex: 1 }]}>
                                <Text style={styles.inputLabel}>Last Name *</Text>
                                <View style={[
                                    styles.inputWrapper,
                                    getInputError('lastName') ? styles.inputError : null
                                ]}>
                                    <MaterialIcons
                                        name="person"
                                        size={20}
                                        color={formData.lastName ? '#ec7f13' : '#9ca3af'}
                                        style={styles.inputIcon}
                                    />
                                    <TextInput
                                        style={styles.textInput}
                                        placeholder="e.g., Mbeki"
                                        placeholderTextColor="#6b7280"
                                        value={formData.lastName}
                                        onChangeText={(text) => handleInputChange('lastName', text)}
                                        autoCapitalize="words"
                                        editable={!localLoading && !isLoading}
                                    />
                                </View>
                                {getInputError('lastName') && (
                                    <Text style={styles.errorText}>{getInputError('lastName')}</Text>
                                )}
                            </View>
                        </View>

                        <View style={styles.inputContainer}>
                            <Text style={styles.inputLabel}>Email Address *</Text>
                            <View style={[
                                styles.inputWrapper,
                                getInputError('email') ? styles.inputError : null
                            ]}>
                                <MaterialIcons
                                    name="mail"
                                    size={20}
                                    color={formData.email ? '#ec7f13' : '#9ca3af'}
                                    style={styles.inputIcon}
                                />
                                <TextInput
                                    style={styles.textInput}
                                    placeholder="e.g., thabo@example.co.za"
                                    placeholderTextColor="#6b7280"
                                    value={formData.email}
                                    onChangeText={(text) => handleInputChange('email', text)}
                                    autoCapitalize="none"
                                    keyboardType="email-address"
                                    autoComplete="email"
                                    editable={!localLoading && !isLoading}
                                />
                            </View>
                            {getInputError('email') && (
                                <Text style={styles.errorText}>{getInputError('email')}</Text>
                            )}
                        </View>

                        <View style={styles.inputContainer}>
                            <Text style={styles.inputLabel}>Phone Number *</Text>
                            <View style={[
                                styles.inputWrapper,
                                getInputError('phone') ? styles.inputError : null
                            ]}>
                                <MaterialIcons
                                    name="call"
                                    size={20}
                                    color={formData.phone ? '#ec7f13' : '#9ca3af'}
                                    style={styles.inputIcon}
                                />
                                <TextInput
                                    style={styles.textInput}
                                    placeholder="e.g., +27 11 123 4567"
                                    placeholderTextColor="#6b7280"
                                    value={formData.phone}
                                    onChangeText={handlePhoneChange}
                                    keyboardType="phone-pad"
                                    autoComplete="tel"
                                    editable={!localLoading && !isLoading}
                                />
                            </View>
                            {getInputError('phone') && (
                                <Text style={styles.errorText}>{getInputError('phone')}</Text>
                            )}
                            <Text style={styles.inputHint}>South African format: +27 followed by your number</Text>
                        </View>
                    </View>

                    {/* Address Section - South African specific */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Delivery Address</Text>

                        <View style={styles.inputContainer}>
                            <Text style={styles.inputLabel}>Street Address *</Text>
                            <View style={[
                                styles.inputWrapper,
                                getInputError('address') ? styles.inputError : null
                            ]}>
                                <MaterialIcons
                                    name="location-on"
                                    size={20}
                                    color={formData.address ? '#ec7f13' : '#9ca3af'}
                                    style={styles.inputIcon}
                                />
                                <TextInput
                                    style={styles.textInput}
                                    placeholder="e.g., 123 Main Road"
                                    placeholderTextColor="#6b7280"
                                    value={formData.address}
                                    onChangeText={(text) => handleInputChange('address', text)}
                                    editable={!localLoading && !isLoading}
                                />
                            </View>
                            {getInputError('address') && (
                                <Text style={styles.errorText}>{getInputError('address')}</Text>
                            )}
                        </View>

                        <View style={styles.inputContainer}>
                            <Text style={styles.inputLabel}>Suburb *</Text>
                            <View style={[
                                styles.inputWrapper,
                                getInputError('suburb') ? styles.inputError : null
                            ]}>
                                <MaterialIcons
                                    name="location-city"
                                    size={20}
                                    color={formData.suburb ? '#ec7f13' : '#9ca3af'}
                                    style={styles.inputIcon}
                                />
                                <TextInput
                                    style={styles.textInput}
                                    placeholder="e.g., Sandton, Rosebank"
                                    placeholderTextColor="#6b7280"
                                    value={formData.suburb}
                                    onChangeText={(text) => handleInputChange('suburb', text)}
                                    editable={!localLoading && !isLoading}
                                />
                            </View>
                            {getInputError('suburb') && (
                                <Text style={styles.errorText}>{getInputError('suburb')}</Text>
                            )}
                        </View>

                        <View style={styles.inputRow}>
                            <View style={[styles.inputContainer, { flex: 1 }]}>
                                <Text style={styles.inputLabel}>City *</Text>
                                <View style={[
                                    styles.inputWrapper,
                                    getInputError('city') ? styles.inputError : null
                                ]}>
                                    <TextInput
                                        style={[styles.textInput, { paddingLeft: 16 }]}
                                        placeholder="e.g., Johannesburg"
                                        placeholderTextColor="#6b7280"
                                        value={formData.city}
                                        onChangeText={(text) => handleInputChange('city', text)}
                                        editable={!localLoading && !isLoading}
                                    />
                                </View>
                                {getInputError('city') && (
                                    <Text style={styles.errorText}>{getInputError('city')}</Text>
                                )}
                            </View>

                            <View style={{ width: 12 }} />

                            <View style={[styles.inputContainer, { flex: 1 }]}>
                                <Text style={styles.inputLabel}>Postal Code *</Text>
                                <View style={[
                                    styles.inputWrapper,
                                    getInputError('postalCode') ? styles.inputError : null
                                ]}>
                                    <TextInput
                                        style={[styles.textInput, { paddingLeft: 16 }]}
                                        placeholder="e.g., 2196"
                                        placeholderTextColor="#6b7280"
                                        value={formData.postalCode}
                                        onChangeText={(text) => handleInputChange('postalCode', text)}
                                        keyboardType="number-pad"
                                        maxLength={4}
                                        editable={!localLoading && !isLoading}
                                    />
                                </View>
                                {getInputError('postalCode') && (
                                    <Text style={styles.errorText}>{getInputError('postalCode')}</Text>
                                )}
                            </View>
                        </View>

                        <View style={styles.inputContainer}>
                            <Text style={styles.inputLabel}>Province *</Text>
                            {getInputError('province') && (
                                <Text style={styles.errorText}>{getInputError('province')}</Text>
                            )}
                            <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                contentContainerStyle={styles.provincesContainer}
                            >
                                {RSA_PROVINCES.map((province) => (
                                    <TouchableOpacity
                                        key={province}
                                        style={[
                                            styles.provinceButton,
                                            isProvinceSelected(province) && styles.provinceButtonSelected,
                                            getInputError('province') && styles.provinceButtonError,
                                        ]}
                                        onPress={() => handleInputChange('province', province)}
                                        disabled={localLoading || isLoading}
                                    >
                                        <Text
                                            style={[
                                                styles.provinceText,
                                                isProvinceSelected(province) && styles.provinceTextSelected,
                                            ]}
                                        >
                                            {province}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>
                        </View>
                    </View>

                    {/* Password Section */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Security</Text>

                        <View style={styles.inputContainer}>
                            <Text style={styles.inputLabel}>Password *</Text>
                            <View style={[
                                styles.inputWrapper,
                                getInputError('password') ? styles.inputError : null
                            ]}>
                                <MaterialIcons
                                    name="lock"
                                    size={20}
                                    color={formData.password ? '#ec7f13' : '#9ca3af'}
                                    style={styles.inputIcon}
                                />
                                <TextInput
                                    style={styles.textInput}
                                    placeholder="Min. 6 characters"
                                    placeholderTextColor="#6b7280"
                                    value={formData.password}
                                    onChangeText={(text) => handleInputChange('password', text)}
                                    secureTextEntry={!showPassword}
                                    editable={!localLoading && !isLoading}
                                />
                                <TouchableOpacity
                                    style={styles.visibilityButton}
                                    onPress={() => setShowPassword(!showPassword)}
                                    disabled={localLoading || isLoading}
                                >
                                    <MaterialIcons
                                        name={showPassword ? "visibility" : "visibility-off"}
                                        size={20}
                                        color="#9ca3af"
                                    />
                                </TouchableOpacity>
                            </View>
                            {getInputError('password') && (
                                <Text style={styles.errorText}>{getInputError('password')}</Text>
                            )}
                        </View>

                        <View style={styles.inputContainer}>
                            <Text style={styles.inputLabel}>Confirm Password *</Text>
                            <View style={[
                                styles.inputWrapper,
                                getInputError('confirmPassword') ? styles.inputError : null
                            ]}>
                                <MaterialIcons
                                    name="lock"
                                    size={20}
                                    color={formData.confirmPassword ? '#ec7f13' : '#9ca3af'}
                                    style={styles.inputIcon}
                                />
                                <TextInput
                                    style={styles.textInput}
                                    placeholder="Confirm your password"
                                    placeholderTextColor="#6b7280"
                                    value={formData.confirmPassword}
                                    onChangeText={(text) => handleInputChange('confirmPassword', text)}
                                    secureTextEntry={!showConfirmPassword}
                                    editable={!localLoading && !isLoading}
                                />
                                <TouchableOpacity
                                    style={styles.visibilityButton}
                                    onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                                    disabled={localLoading || isLoading}
                                >
                                    <MaterialIcons
                                        name={showConfirmPassword ? "visibility" : "visibility-off"}
                                        size={20}
                                        color="#9ca3af"
                                    />
                                </TouchableOpacity>
                            </View>
                            {getInputError('confirmPassword') && (
                                <Text style={styles.errorText}>{getInputError('confirmPassword')}</Text>
                            )}
                        </View>
                    </View>

                    {/* Terms Checkbox */}
                    <View style={styles.termsContainer}>
                        <TouchableOpacity
                            style={[
                                styles.checkbox,
                                formData.acceptedTerms && styles.checkboxChecked,
                                getInputError('acceptedTerms') && styles.checkboxError
                            ]}
                            onPress={() => handleInputChange('acceptedTerms', !formData.acceptedTerms)}
                            disabled={localLoading || isLoading}
                        >
                            {formData.acceptedTerms && (
                                <MaterialIcons name="check" size={16} color="white" />
                            )}
                        </TouchableOpacity>
                        <Text style={styles.termsText}>
                            I agree to the{' '}
                            <Text style={styles.termsLink} onPress={() => Alert.alert('Terms', 'Terms of Service for MegLab South Africa')}>
                                Terms of Service
                            </Text>{' '}
                            and{' '}
                            <Text style={styles.termsLink} onPress={() => Alert.alert('Privacy', 'Privacy Policy compliant with POPIA')}>
                                Privacy Policy (POPIA compliant)
                            </Text>
                        </Text>
                    </View>
                    {getInputError('acceptedTerms') && (
                        <Text style={[styles.errorText, { marginLeft: 32 }]}>{getInputError('acceptedTerms')}</Text>
                    )}

                    {/* Register Button */}
                    <TouchableOpacity
                        style={[
                            styles.registerButton,
                            (localLoading || isLoading) && styles.registerButtonDisabled
                        ]}
                        onPress={handleSubmit}
                        disabled={localLoading || isLoading}
                        activeOpacity={0.9}
                    >
                        {localLoading || isLoading ? (
                            <ActivityIndicator color="white" />
                        ) : (
                            <Text style={styles.registerButtonText}>Create Account</Text>
                        )}
                    </TouchableOpacity>

                    {/* Already have an account? */}
                    <View style={styles.loginLinkContainer}>
                        <Text style={styles.loginText}>
                            Already have an account?{' '}
                            <Text
                                style={styles.loginLink}
                                onPress={handleLogin}
                            >
                                Log In
                            </Text>
                        </Text>
                    </View>

                    {/* Bottom spacer */}
                    <View style={styles.bottomSpacer} />
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

// Styles remain the same...
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#221910',
    },
    keyboardView: {
        flex: 1,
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
        backgroundColor: 'rgba(34, 25, 16, 0.95)',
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
    appBarSpacer: {
        width: 40,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: 16,
        paddingTop: 16,
        paddingBottom: 32,
    },
    headerSection: {
        marginBottom: 32,
        alignItems: 'center',
    },
    headline: {
        color: 'white',
        fontSize: 32,
        fontWeight: '800',
        marginBottom: 8,
    },
    subtitle: {
        color: '#9ca3af',
        fontSize: 16,
        fontWeight: '500',
        lineHeight: 24,
        textAlign: 'center',
    },
    saFlag: {
        marginTop: 12,
        paddingHorizontal: 16,
        paddingVertical: 4,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderRadius: 8,
    },
    saFlagText: {
        fontSize: 20,
    },
    section: {
        backgroundColor: '#2C241B',
        borderRadius: 16,
        padding: 20,
        marginBottom: 16,
    },
    sectionTitle: {
        color: 'white',
        fontSize: 18,
        fontWeight: '700',
        marginBottom: 16,
    },
    inputContainer: {
        marginBottom: 16,
    },
    inputRow: {
        flexDirection: 'row',
        marginBottom: 16,
    },
    inputLabel: {
        color: 'white',
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 8,
        marginLeft: 4,
    },
    inputHint: {
        color: '#6b7280',
        fontSize: 12,
        marginTop: 4,
        marginLeft: 4,
        fontStyle: 'italic',
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#2C241B',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
        height: 56,
    },
    inputError: {
        borderColor: '#EF4444',
        borderWidth: 1,
    },
    inputIcon: {
        marginLeft: 16,
        marginRight: 12,
    },
    textInput: {
        flex: 1,
        color: 'white',
        fontSize: 16,
        height: '100%',
        paddingRight: 16,
    },
    visibilityButton: {
        paddingHorizontal: 16,
        height: '100%',
        justifyContent: 'center',
    },
    errorText: {
        color: '#EF4444',
        fontSize: 12,
        marginTop: 4,
        marginLeft: 4,
    },
    provincesContainer: {
        flexDirection: 'row',
        gap: 8,
        paddingVertical: 4,
    },
    provinceButton: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        backgroundColor: '#2C241B',
        borderRadius: 8,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    provinceButtonSelected: {
        backgroundColor: '#ec7f13',
        borderColor: '#ec7f13',
    },
    provinceButtonError: {
        borderColor: '#EF4444',
    },
    provinceText: {
        color: '#9ca3af',
        fontSize: 12,
        fontWeight: '600',
    },
    provinceTextSelected: {
        color: 'white',
        fontWeight: '700',
    },
    termsContainer: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 8,
        paddingHorizontal: 4,
    },
    checkbox: {
        width: 20,
        height: 20,
        borderRadius: 4,
        marginRight: 12,
        marginTop: 2,
        borderWidth: 2,
        borderColor: '#9ca3af',
        justifyContent: 'center',
        alignItems: 'center',
    },
    checkboxChecked: {
        backgroundColor: '#ec7f13',
        borderColor: '#ec7f13',
    },
    checkboxError: {
        borderColor: '#EF4444',
    },
    termsText: {
        flex: 1,
        color: '#9ca3af',
        fontSize: 14,
        lineHeight: 20,
    },
    termsLink: {
        color: '#ec7f13',
        fontWeight: '600',
    },
    registerButton: {
        backgroundColor: '#ec7f13',
        borderRadius: 12,
        height: 56,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
        shadowColor: '#ec7f13',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.2,
        shadowRadius: 16,
        elevation: 8,
    },
    registerButtonDisabled: {
        opacity: 0.7,
    },
    registerButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '700',
    },
    loginLinkContainer: {
        alignItems: 'center',
        marginBottom: 24,
    },
    loginText: {
        color: '#9ca3af',
        fontSize: 14,
    },
    loginLink: {
        color: '#ec7f13',
        fontWeight: '700',
    },
    bottomSpacer: {
        height: 32,
    },
});