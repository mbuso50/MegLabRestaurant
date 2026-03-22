import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ImageBackground,
    ScrollView,
    SafeAreaView,
    Linking,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

export default function WelcomeScreen() {
    const router = useRouter();

    const handleCreateAccount = () => {
        router.push('/(auth)/RegisterScreen');
    };

    const handleLogin = () => {
        router.push('/(auth)/LoginScreen');
    };

    const handleTermsLink = () => {
        Linking.openURL('https://yourwebsite.com/terms');
    };

    const handlePrivacyLink = () => {
        Linking.openURL('https://yourwebsite.com/privacy');
    };

    return (
        <SafeAreaView style={styles.container}>
            <ImageBackground
                source={{
                    uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDIKiytVAoxw8QI-zMqu_wnP3hwiYrc4CZu2f0ToSZ1FGyoe_G5Tuv5ytSQzuxDcLmwM8PrNES1qybOq77fgC3EzDTUSIuXgPeBkHtUGD4IZB-ML4oRY6G1XnTJHv9RENUxmSQZEz4ywIfL0-IXC1Hvyt3QFHW5HLQ30vezzFqURyw1uHiKaGaPvE2lfp6Zoo1l9bRjLHQHpcD4ImlCEFXsLk95-4Ucnh_TtBpwSLms_P7rXtAKIqFpAhutENea-PBjZoWfiNypD0eZ',
                }}
                style={styles.backgroundImage}
                resizeMode="cover"
            >
                {/* Overlay Top */}
                <View style={styles.overlayTop} />

                {/* Gradient Overlay Bottom using LinearGradient */}
                <LinearGradient
                    colors={['transparent', 'rgba(34, 25, 16, 0.9)']}
                    style={styles.gradientOverlay}
                    locations={[0, 0.8]}
                />

                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    <View style={styles.content}>
                        {/* Top Section: Brand Identity */}
                        <View style={styles.topSection}>
                            {/* Logo Mark */}
                            <View style={styles.logoContainer}>
                                <MaterialIcons name="restaurant" size={48} color="#ec7f13" />
                            </View>

                            {/* Headline */}
                            <Text style={styles.headline}>MegLab</Text>

                            {/* Tagline */}
                            <Text style={styles.tagline}>
                                Taste the Innovation in every bite
                            </Text>
                        </View>

                        {/* Bottom Section: Actions */}
                        <View style={styles.bottomSection}>
                            {/* Primary Action: Sign Up */}
                            <TouchableOpacity
                                style={styles.primaryButton}
                                onPress={handleCreateAccount}
                                activeOpacity={0.9}
                            >
                                <Text style={styles.primaryButtonText}>Create Account</Text>
                            </TouchableOpacity>

                            {/* Secondary Action: Login */}
                            <TouchableOpacity
                                style={styles.secondaryButton}
                                onPress={handleLogin}
                                activeOpacity={0.9}
                            >
                                <Text style={styles.secondaryButtonText}>Log In</Text>
                            </TouchableOpacity>

                            {/* Footer Terms */}
                            <View style={styles.footerContainer}>
                                <Text style={styles.footerText}>
                                    By continuing you agree to our{'\n'}
                                    <Text style={styles.link} onPress={handleTermsLink}>
                                        Terms of Service
                                    </Text>{' '}
                                    &{' '}
                                    <Text style={styles.link} onPress={handlePrivacyLink}>
                                        Privacy Policy
                                    </Text>
                                </Text>
                            </View>
                        </View>
                    </View>
                </ScrollView>
            </ImageBackground>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#221910',
    },
    backgroundImage: {
        flex: 1,
        width: '100%',
    },
    overlayTop: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(34, 25, 16, 0.7)',
    },
    gradientOverlay: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        height: '50%',
    },
    scrollContent: {
        flexGrow: 1,
    },
    content: {
        flex: 1,
        justifyContent: 'space-between',
        paddingHorizontal: 24,
        paddingVertical: 32,
    },
    topSection: {
        alignItems: 'center',
        paddingTop: 64,
    },
    logoContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: 'rgba(236, 127, 19, 0.2)',
        borderWidth: 1,
        borderColor: 'rgba(236, 127, 19, 0.3)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
        shadowColor: '#ec7f13',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 8,
    },
    headline: {
        fontSize: 36,
        fontWeight: '800',
        color: 'white',
        marginBottom: 8,
        textAlign: 'center',
        textShadowColor: 'rgba(0, 0, 0, 0.3)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 4,
    },
    tagline: {
        fontSize: 18,
        fontWeight: '500',
        color: '#d1d5db',
        textAlign: 'center',
        maxWidth: 250,
        lineHeight: 24,
    },
    bottomSection: {
        width: '100%',
        paddingBottom: 24,
    },
    primaryButton: {
        width: '100%',
        height: 56,
        backgroundColor: '#ec7f13',
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
        shadowColor: '#ec7f13',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.25,
        shadowRadius: 16,
        elevation: 8,
    },
    primaryButtonText: {
        color: 'white',
        fontSize: 17,
        fontWeight: '700',
        letterSpacing: 0.5,
    },
    secondaryButton: {
        width: '100%',
        height: 56,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 32,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.2)',
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
    },
    secondaryButtonText: {
        color: 'white',
        fontSize: 17,
        fontWeight: '700',
        letterSpacing: 0.5,
    },
    // Removed unused divider styles:
    // dividerContainer: {
    //     position: 'relative',
    //     alignItems: 'center',
    //     justifyContent: 'center',
    //     paddingVertical: 16,
    //     marginBottom: 24,
    // },
    // dividerLine: {
    //     position: 'absolute',
    //     left: 0,
    //     right: 0,
    //     height: 1,
    //     backgroundColor: 'rgba(255, 255, 255, 0.1)',
    // },
    // dividerText: {
    //     backgroundColor: '#221910',
    //     paddingHorizontal: 12,
    //     fontSize: 12,
    //     fontWeight: '600',
    //     color: 'rgba(255, 255, 255, 0.4)',
    //     textTransform: 'uppercase',
    //     letterSpacing: 2,
    // },
    // Removed unused social buttons styles:
    // socialButtonsContainer: {
    //     flexDirection: 'row',
    //     justifyContent: 'space-between',
    //     gap: 16,
    //     marginBottom: 32,
    // },
    // socialButton: {
    //     flex: 1,
    //     height: 48,
    //     borderRadius: 8,
    //     justifyContent: 'center',
    //     alignItems: 'center',
    //     borderWidth: 1,
    //     borderColor: 'rgba(255, 255, 255, 0.1)',
    //     backgroundColor: 'rgba(255, 255, 255, 0.05)',
    // },
    footerContainer: {
        alignItems: 'center',
    },
    footerText: {
        fontSize: 11,
        color: 'rgba(255, 255, 255, 0.3)',
        textAlign: 'center',
        lineHeight: 16,
    },
    link: {
        textDecorationLine: 'underline',
        color: '#ec7f13',
    },
});