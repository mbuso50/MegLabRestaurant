// app/(auth)/RegisterScreen.tsx
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { useAuthContext } from '../../src/context/AuthContext';
import { RegisterData, validateRegister } from '../../src/validation/auth';

const formatRsaPhoneNumber = (text: string): string => {
    let numbers = text.replace(/\D/g, '');
    if (numbers.startsWith('0')) numbers = '27' + numbers.substring(1);
    if (numbers.length <= 2) return numbers;
    if (numbers.length <= 4) return `+${numbers.substring(0, 2)} ${numbers.substring(2)}`;
    if (numbers.length <= 7) return `+${numbers.substring(0, 2)} ${numbers.substring(2, 4)} ${numbers.substring(4)}`;
    return `+${numbers.substring(0, 2)} ${numbers.substring(2, 4)} ${numbers.substring(4, 7)} ${numbers.substring(7, 11)}`;
};

interface RegisterFormData extends RegisterData {
    address?: string;
    suburb?: string;
    city?: string;
    province?: string;
    postalCode?: string;
}

export default function RegisterScreen() {
    const router = useRouter();
    const { register, isLoading } = useAuthContext();

    const [formData, setFormData] = useState<Partial<RegisterFormData>>({
        firstName: '', lastName: '', email: '', phone: '',
        password: '', confirmPassword: '', acceptedTerms: false,
    });
    const [errors, setErrors] = useState<Partial<Record<keyof RegisterFormData, string>>>({});
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [localLoading, setLocalLoading] = useState(false);

    const handleInputChange = (field: keyof RegisterFormData, value: string | boolean) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
    };

    const handleSubmit = async () => {
        const validation = validateRegister({
            firstName: formData.firstName || '',
            lastName: formData.lastName || '',
            email: formData.email || '',
            phone: formData.phone || '',
            password: formData.password || '',
            confirmPassword: formData.confirmPassword || '',
            acceptedTerms: formData.acceptedTerms || false,
        } as RegisterData);

        if (!validation.isValid) {
            setErrors(validation.errors || {});
            const firstError = Object.values(validation.errors || {})[0];
            if (firstError) Alert.alert('Validation Error', firstError);
            return;
        }

        setLocalLoading(true);
        try {
            await register({
                email: formData.email!,
                password: formData.password!,
                firstName: formData.firstName!,
                lastName: formData.lastName!,
                phone: formData.phone!,
                confirmPassword: formData.confirmPassword!,
                acceptedTerms: formData.acceptedTerms!,
            });

            Alert.alert('Welcome to MegLab!', 'Your account has been created.', [{
                text: 'OK',
                onPress: () => router.replace('/(user)/HomeScreen' as any),
            }]);
        } catch (error: any) {
            let msg = 'Registration failed. Please try again.';
            switch (error.code) {
                case 'auth/email-already-in-use': msg = 'This email is already registered.'; break;
                case 'auth/weak-password': msg = 'Password is too weak (min 6 characters).'; break;
                case 'auth/network-request-failed': msg = 'Network error. Check your connection.'; break;
                default: msg = error.message || msg;
            }
            Alert.alert('Registration Error', msg);
        } finally {
            setLocalLoading(false);
        }
    };

    const getError = (field: keyof RegisterFormData) => errors[field] || '';
    const isSubmitting = localLoading || isLoading;

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#221910" />
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
                <View style={styles.topBar}>
                    <TouchableOpacity onPress={() => router.back()} disabled={isSubmitting}>
                        <MaterialIcons name="arrow-back-ios-new" size={24} color="white" />
                    </TouchableOpacity>
                    <Text style={styles.topBarTitle}>MegLab SA</Text>
                    <View style={{ width: 24 }} />
                </View>

                <ScrollView contentContainerStyle={styles.scroll}>
                    <Text style={styles.headline}>Get Started</Text>
                    <Text style={styles.subtitle}>Create your account to order delicious meals. 🇿🇦</Text>

                    {/* Personal Info */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Personal Information</Text>

                        <View style={styles.row}>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.label}>First Name *</Text>
                                <View style={[styles.input, getError('firstName') ? styles.inputError : null]}>
                                    <MaterialIcons name="person" size={18} color={formData.firstName ? '#ec7f13' : '#9ca3af'} style={styles.icon} />
                                    <TextInput style={styles.textInput} placeholder="Thabo" placeholderTextColor="#6b7280"
                                        value={formData.firstName} onChangeText={t => handleInputChange('firstName', t)}
                                        autoCapitalize="words" editable={!isSubmitting} />
                                </View>
                                {getError('firstName') ? <Text style={styles.error}>{getError('firstName')}</Text> : null}
                            </View>
                            <View style={{ width: 12 }} />
                            <View style={{ flex: 1 }}>
                                <Text style={styles.label}>Last Name *</Text>
                                <View style={[styles.input, getError('lastName') ? styles.inputError : null]}>
                                    <MaterialIcons name="person" size={18} color={formData.lastName ? '#ec7f13' : '#9ca3af'} style={styles.icon} />
                                    <TextInput style={styles.textInput} placeholder="Mbeki" placeholderTextColor="#6b7280"
                                        value={formData.lastName} onChangeText={t => handleInputChange('lastName', t)}
                                        autoCapitalize="words" editable={!isSubmitting} />
                                </View>
                                {getError('lastName') ? <Text style={styles.error}>{getError('lastName')}</Text> : null}
                            </View>
                        </View>

                        <Text style={styles.label}>Email *</Text>
                        <View style={[styles.input, getError('email') ? styles.inputError : null]}>
                            <MaterialIcons name="mail" size={18} color={formData.email ? '#ec7f13' : '#9ca3af'} style={styles.icon} />
                            <TextInput style={styles.textInput} placeholder="thabo@example.co.za" placeholderTextColor="#6b7280"
                                value={formData.email} onChangeText={t => handleInputChange('email', t)}
                                autoCapitalize="none" keyboardType="email-address" editable={!isSubmitting} />
                        </View>
                        {getError('email') ? <Text style={styles.error}>{getError('email')}</Text> : null}

                        <Text style={styles.label}>Phone *</Text>
                        <View style={[styles.input, getError('phone') ? styles.inputError : null]}>
                            <MaterialIcons name="call" size={18} color={formData.phone ? '#ec7f13' : '#9ca3af'} style={styles.icon} />
                            <TextInput style={styles.textInput} placeholder="+27 11 123 4567" placeholderTextColor="#6b7280"
                                value={formData.phone} onChangeText={t => handleInputChange('phone', formatRsaPhoneNumber(t))}
                                keyboardType="phone-pad" editable={!isSubmitting} />
                        </View>
                        {getError('phone') ? <Text style={styles.error}>{getError('phone')}</Text> : null}
                    </View>

                    {/* Password */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Security</Text>

                        <Text style={styles.label}>Password *</Text>
                        <View style={[styles.input, getError('password') ? styles.inputError : null]}>
                            <MaterialIcons name="lock" size={18} color={formData.password ? '#ec7f13' : '#9ca3af'} style={styles.icon} />
                            <TextInput style={styles.textInput} placeholder="Min. 6 characters" placeholderTextColor="#6b7280"
                                value={formData.password} onChangeText={t => handleInputChange('password', t)}
                                secureTextEntry={!showPassword} editable={!isSubmitting} />
                            <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.visibilityBtn}>
                                <MaterialIcons name={showPassword ? 'visibility' : 'visibility-off'} size={18} color="#9ca3af" />
                            </TouchableOpacity>
                        </View>
                        {getError('password') ? <Text style={styles.error}>{getError('password')}</Text> : null}

                        <Text style={styles.label}>Confirm Password *</Text>
                        <View style={[styles.input, getError('confirmPassword') ? styles.inputError : null]}>
                            <MaterialIcons name="lock" size={18} color={formData.confirmPassword ? '#ec7f13' : '#9ca3af'} style={styles.icon} />
                            <TextInput style={styles.textInput} placeholder="Confirm your password" placeholderTextColor="#6b7280"
                                value={formData.confirmPassword} onChangeText={t => handleInputChange('confirmPassword', t)}
                                secureTextEntry={!showConfirmPassword} editable={!isSubmitting} />
                            <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)} style={styles.visibilityBtn}>
                                <MaterialIcons name={showConfirmPassword ? 'visibility' : 'visibility-off'} size={18} color="#9ca3af" />
                            </TouchableOpacity>
                        </View>
                        {getError('confirmPassword') ? <Text style={styles.error}>{getError('confirmPassword')}</Text> : null}
                    </View>

                    {/* Terms */}
                    <TouchableOpacity style={styles.termsRow} onPress={() => handleInputChange('acceptedTerms', !formData.acceptedTerms)}>
                        <View style={[styles.checkbox, formData.acceptedTerms && styles.checkboxChecked]}>
                            {formData.acceptedTerms && <MaterialIcons name="check" size={14} color="white" />}
                        </View>
                        <Text style={styles.termsText}>
                            I agree to the <Text style={styles.link}>Terms of Service</Text> and <Text style={styles.link}>Privacy Policy</Text>
                        </Text>
                    </TouchableOpacity>
                    {getError('acceptedTerms') ? <Text style={[styles.error, { marginLeft: 32 }]}>{getError('acceptedTerms')}</Text> : null}

                    <TouchableOpacity style={[styles.btn, isSubmitting && styles.btnDisabled]} onPress={handleSubmit} disabled={isSubmitting}>
                        {isSubmitting ? <ActivityIndicator color="white" /> : <Text style={styles.btnText}>Create Account</Text>}
                    </TouchableOpacity>

                    <TouchableOpacity onPress={() => router.push('/(auth)/LoginScreen')} style={styles.loginLink}>
                        <Text style={styles.loginLinkText}>Already have an account? <Text style={styles.link}>Log In</Text></Text>
                    </TouchableOpacity>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#221910' },
    topBar: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        paddingHorizontal: 16, paddingVertical: 12,
        borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.1)',
    },
    topBarTitle: { color: 'white', fontSize: 18, fontWeight: '700' },
    scroll: { paddingHorizontal: 16, paddingTop: 24, paddingBottom: 40 },
    headline: { color: 'white', fontSize: 30, fontWeight: '800', marginBottom: 8 },
    subtitle: { color: '#9ca3af', fontSize: 15, marginBottom: 24 },
    section: { backgroundColor: '#2C241B', borderRadius: 16, padding: 16, marginBottom: 16 },
    sectionTitle: { color: 'white', fontSize: 16, fontWeight: '700', marginBottom: 14 },
    row: { flexDirection: 'row', marginBottom: 14 },
    label: { color: 'white', fontSize: 13, fontWeight: '600', marginBottom: 6, marginTop: 4 },
    input: {
        flexDirection: 'row', alignItems: 'center', backgroundColor: '#1e1710',
        borderRadius: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', height: 50, marginBottom: 4,
    },
    inputError: { borderColor: '#EF4444' },
    icon: { marginLeft: 12, marginRight: 8 },
    textInput: { flex: 1, color: 'white', fontSize: 15, paddingRight: 12 },
    visibilityBtn: { paddingHorizontal: 12, height: '100%', justifyContent: 'center' },
    error: { color: '#EF4444', fontSize: 11, marginBottom: 4 },
    termsRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 8, paddingHorizontal: 4 },
    checkbox: {
        width: 20, height: 20, borderRadius: 4, marginRight: 10, marginTop: 2,
        borderWidth: 2, borderColor: '#9ca3af', justifyContent: 'center', alignItems: 'center',
    },
    checkboxChecked: { backgroundColor: '#ec7f13', borderColor: '#ec7f13' },
    termsText: { flex: 1, color: '#9ca3af', fontSize: 13, lineHeight: 20 },
    link: { color: '#ec7f13', fontWeight: '600' },
    btn: {
        backgroundColor: '#ec7f13', borderRadius: 12, height: 52,
        justifyContent: 'center', alignItems: 'center', marginTop: 20, marginBottom: 16,
    },
    btnDisabled: { opacity: 0.6 },
    btnText: { color: 'white', fontSize: 16, fontWeight: '700' },
    loginLink: { alignItems: 'center' },
    loginLinkText: { color: '#9ca3af', fontSize: 14 },
});