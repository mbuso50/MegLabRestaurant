import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    StatusBar,
    TouchableOpacity,
    Dimensions,
    Image,
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Mock locations for the delivery
const RESTAURANT_LOCATION = {
    latitude: 40.7128,
    longitude: -74.0060,
    title: 'MegLab Ramen House',
    description: 'Your order is being prepared here',
};

const DELIVERY_LOCATION = {
    latitude: 40.7295,
    longitude: -73.9965,
    title: 'Your Location',
    description: 'Delivery destination',
};

const DELIVER_LOCATION = {
    latitude: 40.7210,
    longitude: -73.9990,
    title: 'Delivery Partner',
    description: 'Your order is on the way',
};

export default function TrackOrderScreen() {
    const router = useRouter();
    const [deliveryTime, setDeliveryTime] = useState(15); // minutes
    const [deliveryPartner, setDeliveryPartner] = useState({
        name: 'John D.',
        rating: 4.8,
        vehicle: 'Motorcycle',
        plate: 'ABC-123',
        phone: '+1 (555) 123-4567',
    });
    const [mapRegion, setMapRegion] = useState({
        latitude: 40.7215,
        longitude: -73.9987,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
    });

    useEffect(() => {
        // Simulate delivery progress
        const interval = setInterval(() => {
            setDeliveryTime(prev => {
                if (prev <= 0) {
                    clearInterval(interval);
                    return 0;
                }
                return prev - 1;
            });
        }, 60000); // Update every minute

        return () => clearInterval(interval);
    }, []);

    const handleBack = () => {
        router.back();
    };

    const handleCallDelivery = () => {
        console.log('Calling delivery partner:', deliveryPartner.phone);
        // Implement calling functionality
    };

    const handleMessageDelivery = () => {
        console.log('Messaging delivery partner');
        // Implement messaging functionality
    };

    const handleViewOrderDetails = () => {
        router.push('/(orders)/PlacingOrderScreen');
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#221910" />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={handleBack}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                    <MaterialIcons name="arrow-back" size={24} color="white" />
                </TouchableOpacity>
                <View style={styles.headerCenter}>
                    <Text style={styles.headerTitle}>Live Tracking</Text>
                    <Text style={styles.orderId}>#MLAB-789012</Text>
                </View>
                <View style={styles.placeholder} />
            </View>

            {/* Map View */}
            <View style={styles.mapContainer}>
                <MapView
                    style={styles.map}
                    region={mapRegion}
                    showsUserLocation={true}
                    showsMyLocationButton={true}
                >
                    <Marker
                        coordinate={RESTAURANT_LOCATION}
                        title={RESTAURANT_LOCATION.title}
                        description={RESTAURANT_LOCATION.description}
                        pinColor="#ec7f13"
                    >
                        <View style={styles.markerContainer}>
                            <View style={[styles.marker, styles.restaurantMarker]}>
                                <MaterialIcons name="restaurant" size={20} color="white" />
                            </View>
                        </View>
                    </Marker>

                    <Marker
                        coordinate={DELIVERY_LOCATION}
                        title={DELIVERY_LOCATION.title}
                        description={DELIVERY_LOCATION.description}
                        pinColor="#3b82f6"
                    >
                        <View style={styles.markerContainer}>
                            <View style={[styles.marker, styles.destinationMarker]}>
                                <MaterialIcons name="home" size={20} color="white" />
                            </View>
                        </View>
                    </Marker>

                    <Marker
                        coordinate={DELIVER_LOCATION}
                        title={DELIVER_LOCATION.title}
                        description={DELIVER_LOCATION.description}
                    >
                        <View style={styles.markerContainer}>
                            <View style={[styles.marker, styles.deliveryMarker]}>
                                <MaterialIcons name="delivery-dining" size={20} color="white" />
                            </View>
                        </View>
                    </Marker>
                </MapView>

                {/* ETA Overlay */}
                <View style={styles.etaOverlay}>
                    <View style={styles.etaContent}>
                        <View style={styles.etaHeader}>
                            <MaterialIcons name="access-time" size={20} color="#ec7f13" />
                            <Text style={styles.etaTitle}>Estimated Arrival</Text>
                        </View>
                        <Text style={styles.etaTime}>{deliveryTime} min</Text>
                        <Text style={styles.etaText}>Your order is on the way</Text>
                    </View>
                </View>
            </View>

            {/* Delivery Partner Info */}
            <View style={styles.deliveryPartnerCard}>
                <View style={styles.deliveryPartnerHeader}>
                    <View style={styles.driverInfo}>
                        <View style={styles.driverAvatar}>
                            <MaterialIcons name="person" size={24} color="white" />
                        </View>
                        <View style={styles.driverDetails}>
                            <Text style={styles.driverName}>{deliveryPartner.name}</Text>
                            <View style={styles.driverRating}>
                                <MaterialIcons name="star" size={14} color="#fbbf24" />
                                <Text style={styles.ratingText}>{deliveryPartner.rating}</Text>
                                <Text style={styles.vehicleText}> • {deliveryPartner.vehicle}</Text>
                            </View>
                        </View>
                    </View>
                    <Text style={styles.plateText}>{deliveryPartner.plate}</Text>
                </View>

                {/* Action Buttons */}
                <View style={styles.deliveryActions}>
                    <TouchableOpacity
                        style={[styles.deliveryButton, styles.callButton]}
                        onPress={handleCallDelivery}
                    >
                        <MaterialIcons name="call" size={20} color="white" />
                        <Text style={styles.deliveryButtonText}>Call</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.deliveryButton, styles.messageButton]}
                        onPress={handleMessageDelivery}
                    >
                        <MaterialIcons name="message" size={20} color="#ec7f13" />
                        <Text style={[styles.deliveryButtonText, styles.messageButtonText]}>Message</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* Order Summary */}
            <View style={styles.orderSummaryCard}>
                <View style={styles.orderSummaryHeader}>
                    <Text style={styles.orderSummaryTitle}>Your Order</Text>
                    <TouchableOpacity onPress={handleViewOrderDetails}>
                        <Text style={styles.viewDetailsText}>View Details</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.orderItems}>
                    <View style={styles.orderItem}>
                        <Text style={styles.orderItemName} numberOfLines={1}>
                            Spicy Miso Ramen
                        </Text>
                        <Text style={styles.orderItemQuantity}>×1</Text>
                    </View>
                    <View style={styles.orderItem}>
                        <Text style={styles.orderItemName} numberOfLines={1}>
                            Gyoza (6pc)
                        </Text>
                        <Text style={styles.orderItemQuantity}>×1</Text>
                    </View>
                    <View style={styles.orderItem}>
                        <Text style={styles.orderItemName} numberOfLines={1}>
                            Green Tea
                        </Text>
                        <Text style={styles.orderItemQuantity}>×2</Text>
                    </View>
                </View>

                <View style={styles.orderTotal}>
                    <Text style={styles.totalLabel}>Total</Text>
                    <Text style={styles.totalAmount}>$37.09</Text>
                </View>
            </View>

            {/* Safety Tips */}
            <View style={styles.safetyTipsCard}>
                <View style={styles.safetyTipsHeader}>
                    <MaterialIcons name="shield" size={20} color="#ec7f13" />
                    <Text style={styles.safetyTipsTitle}>Safety Tips</Text>
                </View>
                <Text style={styles.safetyTipsText}>
                    • Please verify your order before accepting{'\n'}
                    • Maintain social distance during delivery{'\n'}
                    • Use contactless payment when possible
                </Text>
            </View>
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
        paddingHorizontal: 16,
        paddingTop: 8,
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255, 255, 255, 0.05)',
        backgroundColor: 'rgba(34, 25, 16, 0.95)',
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
    },
    headerCenter: {
        flex: 1,
        alignItems: 'center',
    },
    headerTitle: {
        color: 'white',
        fontSize: 18,
        fontWeight: '700',
        marginBottom: 2,
    },
    orderId: {
        color: '#9ca3af',
        fontSize: 12,
        fontWeight: '500',
    },
    placeholder: {
        width: 40,
    },
    mapContainer: {
        flex: 1,
        position: 'relative',
    },
    map: {
        width: '100%',
        height: '100%',
    },
    etaOverlay: {
        position: 'absolute',
        top: 16,
        left: 16,
        right: 16,
        backgroundColor: 'rgba(42, 32, 22, 0.95)',
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    etaContent: {
        alignItems: 'center',
    },
    etaHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 8,
    },
    etaTitle: {
        color: 'white',
        fontSize: 14,
        fontWeight: '600',
    },
    etaTime: {
        color: '#ec7f13',
        fontSize: 32,
        fontWeight: '700',
        marginBottom: 4,
    },
    etaText: {
        color: '#9ca3af',
        fontSize: 12,
        fontWeight: '500',
    },
    markerContainer: {
        alignItems: 'center',
    },
    marker: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 5,
    },
    restaurantMarker: {
        backgroundColor: '#ec7f13',
    },
    destinationMarker: {
        backgroundColor: '#3b82f6',
    },
    deliveryMarker: {
        backgroundColor: '#10b981',
    },
    deliveryPartnerCard: {
        backgroundColor: '#2a2016',
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255, 255, 255, 0.05)',
    },
    deliveryPartnerHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    driverInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    driverAvatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#393028',
        justifyContent: 'center',
        alignItems: 'center',
    },
    driverDetails: {
        flex: 1,
    },
    driverName: {
        color: 'white',
        fontSize: 16,
        fontWeight: '700',
        marginBottom: 4,
    },
    driverRating: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    ratingText: {
        color: '#fbbf24',
        fontSize: 12,
        fontWeight: '600',
    },
    vehicleText: {
        color: '#9ca3af',
        fontSize: 12,
        fontWeight: '500',
    },
    plateText: {
        color: '#ec7f13',
        fontSize: 14,
        fontWeight: '700',
        backgroundColor: 'rgba(236, 127, 19, 0.1)',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    deliveryActions: {
        flexDirection: 'row',
        gap: 12,
    },
    deliveryButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 12,
        borderRadius: 8,
    },
    callButton: {
        backgroundColor: '#ec7f13',
    },
    messageButton: {
        backgroundColor: 'rgba(236, 127, 19, 0.1)',
        borderWidth: 1,
        borderColor: '#ec7f13',
    },
    deliveryButtonText: {
        color: 'white',
        fontSize: 14,
        fontWeight: '600',
    },
    messageButtonText: {
        color: '#ec7f13',
    },
    orderSummaryCard: {
        backgroundColor: '#2a2016',
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255, 255, 255, 0.05)',
    },
    orderSummaryHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    orderSummaryTitle: {
        color: 'white',
        fontSize: 16,
        fontWeight: '700',
    },
    viewDetailsText: {
        color: '#ec7f13',
        fontSize: 14,
        fontWeight: '600',
    },
    orderItems: {
        gap: 8,
        marginBottom: 12,
    },
    orderItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    orderItemName: {
        color: '#9ca3af',
        fontSize: 14,
        fontWeight: '400',
        flex: 1,
    },
    orderItemQuantity: {
        color: 'white',
        fontSize: 14,
        fontWeight: '600',
        marginLeft: 8,
    },
    orderTotal: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255, 255, 255, 0.1)',
    },
    totalLabel: {
        color: 'white',
        fontSize: 16,
        fontWeight: '700',
    },
    totalAmount: {
        color: '#ec7f13',
        fontSize: 18,
        fontWeight: '700',
    },
    safetyTipsCard: {
        backgroundColor: '#2a2016',
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255, 255, 255, 0.05)',
    },
    safetyTipsHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 8,
    },
    safetyTipsTitle: {
        color: 'white',
        fontSize: 16,
        fontWeight: '700',
    },
    safetyTipsText: {
        color: '#9ca3af',
        fontSize: 12,
        lineHeight: 18,
    },
});