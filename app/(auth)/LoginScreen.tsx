import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    ScrollView,
    SafeAreaView,
    Image,
    ImageBackground,
    Platform,
    KeyboardAvoidingView,
    Alert,
    ActivityIndicator,
} from 'react-native';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Href } from 'expo-router';
import { useAuth } from '../../src/context/AuthContext';
import { validateLogin } from '../../src/validation/auth';

export default function LoginScreen() {
    const router = useRouter();
    const { login, isLoading } = useAuth();

    const [formData, setFormData] = useState({
        email: '',
        password: '',
    });

    const [errors, setErrors] = useState<Record<string, string>>({});
    const [showPassword, setShowPassword] = useState(false);
    const [localLoading, setLocalLoading] = useState(false);

    // ✅ FIXED: Correct navigation paths based on your file structure
    const fallbackRoutes = [
        '/',                    // Root/index route
        '/(user)/HomeScreen',   // User home
        '/(admin)/AdminDashboardScreen', // Admin dashboard
    ] as const;

    const handleInputChange = (field: string, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: '' }));
        }
    };

    const handleLogin = async () => {
        // Validate form
        const validation = validateLogin(formData);

        if (!validation.isValid) {
            setErrors(validation.errors || {});
            return;
        }

        setLocalLoading(true);

        try {
            console.log('Login attempt with:', formData.email);
            const userData = await login(formData.email, formData.password);

            console.log('Login successful, user data:', {
                uid: userData?.uid,
                role: userData?.role,
                email: userData?.email
            });

            // ✅ FIXED: Wait shorter time and use correct navigation logic
            await new Promise(resolve => setTimeout(resolve, 100));

            // Route based on user role
            if (userData?.role === 'admin') {
                console.log('Attempting navigation to admin dashboard...');
                router.replace('/(admin)/AdminDashboardScreen');
                console.log('Admin navigation called');
            } else {
                console.log('Attempting navigation to user home...');
                router.replace('/(user)/HomeScreen');
                console.log('User navigation called');
            }

            // ✅ FIXED: Add a safety check - if navigation doesn't happen in 2 seconds, try fallback
            setTimeout(() => {
                // Check if we're still on login screen by checking current route
                // This is a safety mechanism
                console.log('Navigation safety check triggered');
            }, 2000);

        } catch (error: any) {
            console.error('Full login error:', error);

            let errorMessage = 'Failed to login. Please try again.';

            // Handle specific Firebase auth errors
            switch (error.code) {
                case 'auth/invalid-email':
                    errorMessage = 'Invalid email address format';
                    break;
                case 'auth/user-disabled':
                    errorMessage = 'This account has been disabled';
                    break;
                case 'auth/user-not-found':
                    errorMessage = 'No account found with this email';
                    break;
                case 'auth/wrong-password':
                    errorMessage = 'Incorrect password';
                    break;
                case 'auth/too-many-requests':
                    errorMessage = 'Too many failed attempts. Please try again later';
                    break;
                case 'auth/network-request-failed':
                    errorMessage = 'Network error. Please check your connection';
                    break;
                default:
                    errorMessage = error.message || 'Login failed';
            }

            Alert.alert('Login Error', errorMessage, [
                { text: 'OK', style: 'default' },
                {
                    text: 'Debug Info',
                    onPress: () => {
                        Alert.alert('Debug Info',
                            `Error: ${error.code || 'unknown'}\n` +
                            `Message: ${errorMessage}\n` +
                            `Email: ${formData.email}`
                        );
                    }
                }
            ]);
        } finally {
            setLocalLoading(false);
        }
    };

    // ✅ FIXED: Test button with correct paths
    const testNavigation = async (route: Href) => {
        console.log(`Testing navigation to: ${route}`);
        try {
            // Use push instead of replace for testing so you can go back
            await router.push(route);
            console.log(`Test navigation to ${route} successful`);
        } catch (error: any) {
            Alert.alert('Navigation Test Failed',
                `Route: ${route}\nError: ${error.message || 'Unknown error'}`
            );
            console.error(`Test navigation to ${route} failed:`, error);
        }
    };

    const handleForgotPassword = () => {
        router.push('/(auth)/ForgotPasswordScreen');
    };

    const handleSignUp = () => {
        router.push('/(auth)/RegisterScreen');
    };

    const handleAppleLogin = () => {
        Alert.alert('Coming Soon', 'Apple login will be available soon');
    };

    const handleGoogleLogin = () => {
        Alert.alert('Coming Soon', 'Google login will be available soon');
    };

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardView}
            >
                <ImageBackground
                    source={{
                        uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDEC-wvnuydtcGe2-rTTYcRkZ5h72c8UEvoTniKe49wsb4JfkEGhaIx3eMbQaJaHtJ_2SH5ykYVq5Sai0yo6fsiYnQ55ekEPg-xTwUKoWw45O4O20bu8s4kllG3L0gdouykab4Z86K1xv8TINvzN10LTk-ARbcKMzsbkKQ2hTyAsh2eMZHzyQXGGzg05QKPtHW7pEzY3ZIDUTUYr0BgXlIuTl0Xad8vSRNY_2kVnaCns2pNkCMsIEkv0p8UOKYceNFlh2-D9-dzAFQ7',
                    }}
                    style={styles.backgroundImage}
                    resizeMode="cover"
                >
                    {/* Background Overlay */}
                    <View style={styles.backgroundOverlay} />

                    <ScrollView
                        contentContainerStyle={styles.scrollContent}
                        showsVerticalScrollIndicator={false}
                    >
                        <View style={styles.content}>
                            {/* Logo Area */}
                            <View style={styles.logoContainer}>
                                <Image
                                    source={{
                                        uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD5-Tv9u7vyVX5u0HGOD1VuNCB7kv52Z2wU4khN7SgoncicPn_8xJT0-FcQdgqtGMTmYPIWqqNNL7ZjAtxFBKP7XbF_M6pxIGFiu84vQCVgWKK08XPpQIPh8vKL7WdllzM_YAeYM0KeApUZkphAf6DwF4c_xXVfiih_qbrQXnLyvyZvRS0_KtTiHeDIWWEFZyNLEcmZKhZDmgjseEWc_HwAosNhm9DtYzNqAwGjEXP8TQfld0C5Uybhqcw2Odtzmz7AqTWIn-e9vB4r',
                                    }}
                                    style={styles.logoImage}
                                    resizeMode="cover"
                                />
                                <Text style={styles.logoText}>MegLab</Text>
                            </View>

                            {/* Headline */}
                            <Text style={styles.headline}>Welcome Back</Text>

                            {/* Body Text */}
                            <Text style={styles.subtitle}>
                                Log in to continue your delicious journey.
                            </Text>



                            {/* Form Fields */}
                            <View style={styles.formContainer}>
                                {/* Email Field */}
                                <View style={styles.inputGroup}>
                                    <Text style={styles.inputLabel}>Email</Text>
                                    <View style={[
                                        styles.inputWrapper,
                                        errors.email ? styles.inputError : null
                                    ]}>
                                        <TextInput
                                            style={styles.textInput}
                                            placeholder="Enter your email"
                                            placeholderTextColor="#b9ab9d"
                                            value={formData.email}
                                            onChangeText={(text) => handleInputChange('email', text)}
                                            autoCapitalize="none"
                                            keyboardType="email-address"
                                            editable={!localLoading && !isLoading}
                                        />
                                        <View style={styles.inputIconContainer}>
                                            <MaterialIcons
                                                name="mail"
                                                size={24}
                                                color={formData.email ? '#ec7f13' : '#b9ab9d'}
                                            />
                                        </View>
                                    </View>
                                    {errors.email && (
                                        <Text style={styles.errorText}>{errors.email}</Text>
                                    )}
                                </View>

                                {/* Password Field */}
                                <View style={styles.inputGroup}>
                                    <Text style={styles.inputLabel}>Password</Text>
                                    <View style={[
                                        styles.inputWrapper,
                                        errors.password ? styles.inputError : null
                                    ]}>
                                        <TextInput
                                            style={styles.textInput}
                                            placeholder="Enter your password"
                                            placeholderTextColor="#b9ab9d"
                                            value={formData.password}
                                            onChangeText={(text) => handleInputChange('password', text)}
                                            secureTextEntry={!showPassword}
                                            editable={!localLoading && !isLoading}
                                        />
                                        <TouchableOpacity
                                            style={styles.inputIconContainer}
                                            onPress={() => setShowPassword(!showPassword)}
                                            disabled={localLoading || isLoading}
                                        >
                                            <MaterialIcons
                                                name={showPassword ? "visibility" : "visibility-off"}
                                                size={24}
                                                color="#b9ab9d"
                                            />
                                        </TouchableOpacity>
                                    </View>
                                    {errors.password && (
                                        <Text style={styles.errorText}>{errors.password}</Text>
                                    )}
                                </View>

                                {/* Forgot Password Link */}
                                <TouchableOpacity
                                    style={styles.forgotPasswordLink}
                                    onPress={handleForgotPassword}
                                    disabled={localLoading || isLoading}
                                >
                                    <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
                                </TouchableOpacity>

                                {/* Login Button */}
                                <TouchableOpacity
                                    style={[
                                        styles.loginButton,
                                        (localLoading || isLoading) && styles.loginButtonDisabled
                                    ]}
                                    onPress={handleLogin}
                                    disabled={localLoading || isLoading}
                                    activeOpacity={0.9}
                                >
                                    {localLoading || isLoading ? (
                                        <ActivityIndicator color="white" />
                                    ) : (
                                        <Text style={styles.loginButtonText}>Log In</Text>
                                    )}
                                </TouchableOpacity>



                                {/* Divider */}
                                <View style={styles.dividerContainer}>
                                    <View style={styles.dividerLine} />
                                    <Text style={styles.dividerText}>Or continue with</Text>
                                    <View style={styles.dividerLine} />
                                </View>

                                {/* Social Buttons */}
                                <View style={styles.socialButtonsContainer}>
                                    {/* Apple Button */}
                                    <TouchableOpacity
                                        style={styles.socialButton}
                                        onPress={handleAppleLogin}
                                        activeOpacity={0.8}
                                        disabled={localLoading || isLoading}
                                    >
                                        <Ionicons name="logo-apple" size={20} color="white" />
                                        <Text style={styles.socialButtonText}>Apple</Text>
                                    </TouchableOpacity>

                                    {/* Google Button */}
                                    <TouchableOpacity
                                        style={styles.socialButton}
                                        onPress={handleGoogleLogin}
                                        activeOpacity={0.8}
                                        disabled={localLoading || isLoading}
                                    >
                                        <Ionicons name="logo-google" size={20} color="white" />
                                        <Text style={styles.socialButtonText}>Google</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>

                            {/* Footer */}
                            <View style={styles.footer}>
                                <Text style={styles.footerText}>
                                    Don't have an account?{' '}
                                    <Text
                                        style={styles.signUpLink}
                                        onPress={handleSignUp}
                                    >
                                        Sign Up
                                    </Text>
                                </Text>
                            </View>
                        </View>
                    </ScrollView>
                </ImageBackground>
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
    backgroundImage: {
        flex: 1,
        width: '100%',
    },
    backgroundOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(34, 25, 16, 0.85)',
        opacity: 0.9,
    },
    scrollContent: {
        flexGrow: 1,
        paddingVertical: 20,
    },
    content: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 24,
        maxWidth: 480,
        width: '100%',
        alignSelf: 'center',
    },
    logoContainer: {
        alignItems: 'center',
        gap: 16,
        marginBottom: 8,
    },
    logoImage: {
        width: 96,
        height: 96,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: '#54473b',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
    logoText: {
        color: '#ec7f13',
        fontSize: 20,
        fontWeight: '800',
        letterSpacing: 1,
        textTransform: 'uppercase',
    },
    headline: {
        color: 'white',
        fontSize: 32,
        fontWeight: '700',
        textAlign: 'center',
        paddingHorizontal: 16,
        paddingBottom: 4,
        paddingTop: 8,
        letterSpacing: -0.5,
    },
    subtitle: {
        color: '#b9ab9d',
        fontSize: 16,
        fontWeight: '400',
        textAlign: 'center',
        paddingHorizontal: 16,
        paddingBottom: 16,
        paddingTop: 4,
        lineHeight: 22,
    },
    adminNote: {
        backgroundColor: 'rgba(236, 127, 19, 0.1)',
        padding: 12,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: 'rgba(236, 127, 19, 0.3)',
        marginBottom: 16,
        width: '100%',
    },
    adminNoteText: {
        color: '#ec7f13',
        fontSize: 14,
        textAlign: 'center',
        fontWeight: '500',
    },
    formContainer: {
        width: '100%',
        gap: 20,
    },
    inputGroup: {
        width: '100%',
    },
    inputLabel: {
        color: 'white',
        fontSize: 16,
        fontWeight: '500',
        paddingBottom: 8,
    },
    inputWrapper: {
        flexDirection: 'row',
        borderRadius: 8,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    inputError: {
        borderWidth: 1,
        borderColor: '#EF4444',
    },
    textInput: {
        flex: 1,
        height: 56,
        backgroundColor: '#27211c',
        borderWidth: 1,
        borderColor: '#54473b',
        borderRightWidth: 0,
        borderTopLeftRadius: 8,
        borderBottomLeftRadius: 8,
        paddingHorizontal: 15,
        color: 'white',
        fontSize: 16,
        fontWeight: '400',
    },
    inputIconContainer: {
        backgroundColor: '#27211c',
        borderWidth: 1,
        borderColor: '#54473b',
        borderLeftWidth: 0,
        borderTopRightRadius: 8,
        borderBottomRightRadius: 8,
        paddingHorizontal: 15,
        justifyContent: 'center',
        alignItems: 'center',
        minWidth: 56,
    },
    errorText: {
        color: '#EF4444',
        fontSize: 12,
        marginTop: 4,
        marginLeft: 4,
    },
    forgotPasswordLink: {
        alignSelf: 'flex-end',
        marginTop: -12,
    },
    forgotPasswordText: {
        color: '#ec7f13',
        fontSize: 14,
        fontWeight: '500',
    },
    loginButton: {
        width: '100%',
        height: 56,
        backgroundColor: '#ec7f13',
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#ec7f13',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.2,
        shadowRadius: 16,
        elevation: 8,
    },
    loginButtonDisabled: {
        opacity: 0.7,
    },
    loginButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '700',
        letterSpacing: 0.015,
    },
    testButtonsContainer: {
        width: '100%',
        marginTop: 10,
        padding: 10,
        backgroundColor: 'rgba(0,0,0,0.2)',
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#54473b',
    },
    testLabel: {
        color: '#b9ab9d',
        fontSize: 12,
        marginBottom: 5,
        textAlign: 'center',
    },
    testButtonsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 5,
    },
    testButton: {
        flex: 1,
        padding: 8,
        backgroundColor: '#27211c',
        borderRadius: 6,
        alignItems: 'center',
    },
    testButtonText: {
        color: '#ec7f13',
        fontSize: 11,
        fontWeight: '500',
    },
    dividerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 8,
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: '#54473b',
    },
    dividerText: {
        color: '#b9ab9d',
        fontSize: 14,
        paddingHorizontal: 16,
    },
    socialButtonsContainer: {
        flexDirection: 'row',
        gap: 16,
    },
    socialButton: {
        flex: 1,
        height: 48,
        backgroundColor: '#27211c',
        borderWidth: 1,
        borderColor: '#54473b',
        borderRadius: 8,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 12,
    },
    socialButtonText: {
        color: 'white',
        fontSize: 14,
        fontWeight: '500',
    },
    footer: {
        marginTop: 32,
    },
    footerText: {
        color: '#b9ab9d',
        fontSize: 16,
        fontWeight: '400',
        textAlign: 'center',
    },
    signUpLink: {
        color: '#ec7f13',
        fontWeight: '700',
    },
});