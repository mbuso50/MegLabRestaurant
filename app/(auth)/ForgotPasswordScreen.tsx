import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    ScrollView,
    SafeAreaView,
    KeyboardAvoidingView,
    Platform,
    Alert,
    Animated,
    Easing,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

import { useAuthContext } from '../../src/context/AuthContext';
import { validateForgotPassword } from '../../src/validation/auth';
import { COLORS as colors } from '../../src/validation/color';
import { useSafeFetch } from '../../src/hooks/useSafeFetch';

export default function ForgotPasswordScreen() {
    const router = useRouter();
    const { resetPassword, isLoading: authLoading } = useAuthContext();
    const { loading: fetchLoading } = useSafeFetch();

    const [formData, setFormData] = useState({
        email: '',
    });

    const [errors, setErrors] = useState<Record<string, string>>({});
    const [successMessage, setSuccessMessage] = useState<string>('');
    const spinAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (fetchLoading) {
            Animated.loop(
                Animated.timing(spinAnim, {
                    toValue: 1,
                    duration: 1000,
                    easing: Easing.linear,
                    useNativeDriver: true,
                })
            ).start();
        } else {
            spinAnim.setValue(0);
            spinAnim.stopAnimation();
        }
    }, [fetchLoading, spinAnim]);

    const spin = spinAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '360deg'],
    });

    const handleBack = () => {
        router.back();
    };

    const handleHelp = () => {
        Alert.alert(
            'Help',
            'Need assistance? Contact support@meglab.co.za\n\nPhone: 0800 123 456',
            [{ text: 'OK' }]
        );
    };

    const handleInputChange = (field: string, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: '' }));
        }
        if (successMessage) {
            setSuccessMessage('');
        }
    };

    const handleSendInstructions = async () => {
        setSuccessMessage('');
        const validation = validateForgotPassword(formData);

        if (!validation.isValid) {
            setErrors(validation.errors || {});
            return;
        }
        setErrors({});

        try {
            await resetPassword(formData.email);

            setSuccessMessage('Password reset instructions have been sent to your email. Please check your inbox and spam folder.');

            Alert.alert(
                'Instructions Sent',
                'Password reset instructions have been sent to your email. Please check your inbox and spam folder.',
                [
                    {
                        text: 'OK',
                        onPress: () => {
                            router.push('/(auth)/LoginScreen');
                        },
                    },
                ]
            );
        } catch (error: any) {
            let errorMessage = 'Failed to send reset instructions. Please try again.';

            switch (error.code) {
                case 'auth/invalid-email':
                    errorMessage = 'Invalid email address format';
                    break;
                case 'auth/user-not-found':
                    errorMessage = 'No account found with this email';
                    break;
                case 'auth/too-many-requests':
                    errorMessage = 'Too many requests. Please try again later';
                    break;
                case 'auth/network-request-failed':
                    errorMessage = 'Network error. Please check your connection';
                    break;
                default:
                    errorMessage = error.message || 'Failed to send reset email';
            }

            Alert.alert('Error', errorMessage);
        }
    };

    const handleLogin = () => {
        router.push('/(auth)/LoginScreen');
    };

    const isLoading = authLoading || fetchLoading;

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardView}
            >
                <LinearGradient
                    colors={[colors.neutral.background, colors.neutral.surface, colors.neutral.background]}
                    style={styles.background}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                >
                    <ScrollView
                        contentContainerStyle={styles.scrollContent}
                        showsVerticalScrollIndicator={false}
                    >
                        <View style={styles.content}>
                            {/* Top Navigation Bar */}
                            <View style={styles.navBar}>
                                <TouchableOpacity
                                    style={styles.navButton}
                                    onPress={handleBack}
                                    disabled={isLoading}
                                >
                                    <MaterialIcons
                                        name="arrow-back-ios"
                                        size={24}
                                        color={colors.text.primary}
                                    />
                                </TouchableOpacity>

                                <View style={styles.navTitleContainer}>
                                    <Text style={styles.navTitle}>Reset Password</Text>
                                </View>

                                <TouchableOpacity
                                    style={styles.navButton}
                                    onPress={handleHelp}
                                    disabled={isLoading}
                                >
                                    <MaterialIcons
                                        name="help-outline"
                                        size={24}
                                        color={colors.text.secondary}
                                    />
                                </TouchableOpacity>
                            </View>

                            <View style={styles.spacer} />

                            {/* Hero Illustration */}
                            <View style={styles.heroContainer}>
                                <View style={styles.heroCircle}>
                                    <MaterialIcons
                                        name="lock-reset"
                                        size={48}
                                        color={colors.primary.orange}
                                    />
                                    <View style={styles.decorativeDot} />
                                </View>
                            </View>

                            {/* Headline & Body Text */}
                            <View style={styles.textContainer}>
                                <Text style={styles.headline}>Forgot Password?</Text>
                                <Text style={styles.subtitle}>
                                    Don't worry! It happens. Please enter the email associated with your account.
                                </Text>
                            </View>

                            {/* Input Form Section */}
                            <View style={styles.formContainer}>
                                {/* Email Address Input */}
                                <View style={styles.inputGroup}>
                                    <Text style={styles.inputLabel}>Email Address</Text>
                                    <View style={[
                                        styles.inputWrapper,
                                        errors.email ? styles.inputError : null,
                                        successMessage ? styles.inputSuccess : null,
                                    ]}>
                                        <MaterialIcons
                                            name="mail"
                                            size={24}
                                            color={
                                                errors.email ? colors.state.error :
                                                    successMessage ? colors.state.success :
                                                        formData.email ? colors.primary.orange : colors.text.secondary
                                            }
                                            style={styles.inputIcon}
                                        />
                                        <TextInput
                                            style={styles.textInput}
                                            placeholder="example@meglab.co.za"
                                            placeholderTextColor={colors.text.secondary}
                                            value={formData.email}
                                            onChangeText={(text) => handleInputChange('email', text)}
                                            autoCapitalize="none"
                                            keyboardType="email-address"
                                            autoComplete="email"
                                            textContentType="emailAddress"
                                            editable={!isLoading}
                                            autoFocus={true}
                                        />
                                        {isLoading && (
                                            <Animated.View style={{ transform: [{ rotate: spin }], marginRight: 16 }}>
                                                <MaterialIcons
                                                    name="refresh"
                                                    size={20}
                                                    color={colors.text.secondary}
                                                />
                                            </Animated.View>
                                        )}
                                    </View>
                                    {errors.email && (
                                        <Text style={styles.errorText}>{errors.email}</Text>
                                    )}
                                    {successMessage && (
                                        <Text style={styles.successText}>{successMessage}</Text>
                                    )}
                                </View>

                                {/* Primary Action Button */}
                                <TouchableOpacity
                                    style={[
                                        styles.sendButton,
                                        isLoading && styles.sendButtonDisabled,
                                    ]}
                                    onPress={handleSendInstructions}
                                    disabled={isLoading}
                                    activeOpacity={0.8}
                                >
                                    {isLoading ? (
                                        <View style={styles.loadingContainer}>
                                            <Animated.View style={{ transform: [{ rotate: spin }] }}>
                                                <MaterialIcons name="refresh" size={20} color="white" />
                                            </Animated.View>
                                            <Text style={styles.sendButtonText}>Sending...</Text>
                                        </View>
                                    ) : (
                                        <>
                                            <Text style={styles.sendButtonText}>Send Instructions</Text>
                                            <MaterialIcons
                                                name="arrow-forward"
                                                size={20}
                                                color="white"
                                            />
                                        </>
                                    )}
                                </TouchableOpacity>
                            </View>

                            <View style={styles.flexSpacer} />

                            {/* Success Message Section */}
                            {successMessage && !errors.email && (
                                <View style={styles.successContainer}>
                                    <MaterialIcons
                                        name="check-circle"
                                        size={24}
                                        color={colors.state.success}
                                    />
                                    <Text style={styles.successMessageText}>
                                        Check your email for reset instructions
                                    </Text>
                                </View>
                            )}

                            {/* Footer */}
                            <View style={styles.footer}>
                                <Text style={styles.footerText}>
                                    Remember your password?{' '}
                                    <Text
                                        style={styles.loginLink}
                                        onPress={isLoading ? undefined : handleLogin}
                                    >
                                        Log in
                                    </Text>
                                </Text>
                            </View>
                        </View>
                    </ScrollView>
                </LinearGradient>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.neutral.background,
    },
    keyboardView: {
        flex: 1,
    },
    background: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        paddingVertical: 20,
    },
    content: {
        flex: 1,
        maxWidth: 400,
        width: '100%',
        alignSelf: 'center',
        paddingHorizontal: 16,
    },
    navBar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        minHeight: 56,
        paddingVertical: 8,
    },
    navButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.neutral.surface,
    },
    navTitleContainer: {
        flex: 1,
        alignItems: 'center',
    },
    navTitle: {
        color: colors.text.primary,
        fontSize: 16,
        fontWeight: '600',
    },
    spacer: {
        height: 32,
    },
    heroContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        gap: 24,
        marginBottom: 32,
    },
    heroCircle: {
        width: 112,
        height: 112,
        borderRadius: 56,
        backgroundColor: 'rgba(236, 127, 19, 0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(236, 127, 19, 0.2)',
        shadowColor: colors.primary.orange,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.3,
        shadowRadius: 40,
        elevation: 20,
        position: 'relative',
    },
    decorativeDot: {
        position: 'absolute',
        top: 10,
        right: 16,
        width: 12,
        height: 12,
        backgroundColor: colors.primary.orange,
        borderRadius: 6,
    },
    textContainer: {
        gap: 12,
        marginBottom: 40,
        paddingHorizontal: 8,
        alignItems: 'center',
    },
    headline: {
        color: colors.text.primary,
        fontSize: 32,
        fontWeight: '700',
        textAlign: 'center',
        letterSpacing: -0.5,
    },
    subtitle: {
        color: colors.text.secondary,
        fontSize: 16,
        fontWeight: '400',
        textAlign: 'center',
        lineHeight: 24,
    },
    formContainer: {
        width: '100%',
        gap: 24,
    },
    inputGroup: {
        gap: 8,
    },
    inputLabel: {
        color: colors.text.primary,
        fontSize: 14,
        fontWeight: '600',
        marginLeft: 4,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.neutral.surface,
        borderWidth: 1,
        borderColor: colors.neutral.border,
        borderRadius: 12,
        height: 56,
        paddingRight: 16,
    },
    inputError: {
        borderColor: colors.state.error,
        borderWidth: 1,
    },
    inputSuccess: {
        borderColor: colors.state.success,
        borderWidth: 1,
    },
    inputIcon: {
        marginLeft: 16,
        marginRight: 12,
    },
    textInput: {
        flex: 1,
        color: colors.text.primary,
        fontSize: 16,
        fontWeight: '500',
        height: '100%',
    },
    errorText: {
        color: colors.state.error,
        fontSize: 12,
        marginTop: 4,
        marginLeft: 4,
    },
    successText: {
        color: colors.state.success,
        fontSize: 12,
        marginTop: 4,
        marginLeft: 4,
    },
    sendButton: {
        width: '100%',
        height: 56,
        backgroundColor: colors.primary.orange,
        borderRadius: 12,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
        shadowColor: colors.primary.orange,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.2,
        shadowRadius: 16,
        elevation: 8,
        marginTop: 8,
    },
    sendButtonDisabled: {
        opacity: 0.7,
    },
    loadingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    sendButtonText: {
        color: colors.text.primary,
        fontSize: 16,
        fontWeight: '700',
    },
    flexSpacer: {
        flex: 1,
    },
    successContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 12,
        paddingHorizontal: 16,
        backgroundColor: 'rgba(34, 197, 94, 0.1)',
        borderRadius: 8,
        marginBottom: 16,
    },
    successMessageText: {
        color: colors.state.success,
        fontSize: 14,
        fontWeight: '500',
    },
    footer: {
        paddingTop: 32,
        paddingBottom: 16,
        alignItems: 'center',
    },
    footerText: {
        color: colors.text.secondary,
        fontSize: 14,
        fontWeight: '500',
        textAlign: 'center',
    },
    loginLink: {
        color: colors.primary.orange,
        fontWeight: '700',
        textDecorationLine: 'underline',
    },
});