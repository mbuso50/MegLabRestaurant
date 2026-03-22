import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    SafeAreaView,
    StatusBar,
    Image,
    Dimensions,
} from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface OrderItem {
    id: string;
    name: string;
    quantity: number;
    price: number;
    image?: string;
}

interface DeliveryInfo {
    orderId: string;
    estimatedArrival: number; // minutes
    deliveryPartner: {
        name: string;
        rating: number;
        vehicle: string;
        plate: string;
        phone: string;
        avatar?: string;
    };
    items: OrderItem[];
    total: number;
}

export default function TrackOrderScreen() {
    const router = useRouter();
    const { id } = useLocalSearchParams();

    const [deliveryTime, setDeliveryTime] = useState(15); // minutes
    const [deliveryInfo] = useState<DeliveryInfo>({
        orderId: `#MLAB-${id || '789012'}`,
        estimatedArrival: 15,
        deliveryPartner: {
            name: 'John D.',
            rating: 4.8,
            vehicle: 'Motorcycle',
            plate: 'ABC-123',
            phone: '+1 (555) 123-4567',
            avatar: 'https://via.placeholder.com/100',
        },
        items: [
            {
                id: '1',
                name: 'Spicy Miso Ramen',
                quantity: 1,
                price: 14.00,
                image: 'https://via.placeholder.com/150',
            },
            {
                id: '2',
                name: 'Gyoza (6pc)',
                quantity: 1,
                price: 6.50,
                image: 'https://via.placeholder.com/150',
            },
            {
                id: '3',
                name: 'Green Tea',
                quantity: 2,
                price: 6.00,
            },
        ],
        total: 37.09,
    });

    const [locations] = useState({
        restaurant: {
            latitude: 40.7128,
            longitude: -74.0060,
            title: 'MegLab Ramen House',
            description: 'Your order is being prepared here',
        },
        destination: {
            latitude: 40.7295,
            longitude: -73.9965,
            title: 'Your Location',
            description: 'Delivery destination',
        },
        driver: {
            latitude: 40.7210,
            longitude: -73.9990,
            title: 'Delivery Partner',
            description: 'Your order is on the way',
        },
    });

    const [mapRegion] = useState({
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
        console.log('Calling delivery partner:', deliveryInfo.deliveryPartner.phone);
        // Implement calling functionality
        // Linking.openURL(`tel:${deliveryInfo.deliveryPartner.phone}`)
    };

    const handleMessageDelivery = () => {
        console.log('Messaging delivery partner');
        // Implement messaging functionality
        // Linking.openURL(`sms:${deliveryInfo.deliveryPartner.phone}`)
    };

    const handleViewOrderDetails = () => {
        // FIXED: Use proper route
        router.push({
            pathname: '/(orders)/OrderDetailScreen',
            params: { id: id as string }
        });
    };

    const handleGoHome = () => {
        // FIXED: Use proper route
        router.replace({ pathname: '/(user)/HomeScreen' });
    };

    const renderOrderItem = (item: OrderItem) => (
        <View key={item.id} style={styles.orderItem}>
            {item.image && (
                <Image
                    source={{ uri: item.image }}
                    style={styles.itemImage}
                    resizeMode="cover"
                />
            )}
            <View style={styles.itemDetails}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemQuantity}>×{item.quantity}</Text>
            </View>
            <Text style={styles.itemPrice}>${(item.price * item.quantity).toFixed(2)}</Text>
        </View>
    );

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
                    <Text style={styles.orderId}>{deliveryInfo.orderId}</Text>
                </View>
                <TouchableOpacity
                    style={styles.homeButton}
                    onPress={handleGoHome}
                >
                    <MaterialIcons name="home" size={24} color="white" />
                </TouchableOpacity>
            </View>

            {/* Map View */}
            <View style={styles.mapContainer}>
                <MapView
                    style={styles.map}
                    region={mapRegion}
                    showsUserLocation={true}
                    showsMyLocationButton={true}
                    showsPointsOfInterest={false}
                >
                    {/* Restaurant Marker */}
                    <Marker
                        coordinate={locations.restaurant}
                        title={locations.restaurant.title}
                        description={locations.restaurant.description}
                    >
                        <View style={styles.markerContainer}>
                            <View style={[styles.marker, styles.restaurantMarker]}>
                                <MaterialIcons name="restaurant" size={20} color="white" />
                            </View>
                        </View>
                    </Marker>

                    {/* Destination Marker */}
                    <Marker
                        coordinate={locations.destination}
                        title={locations.destination.title}
                        description={locations.destination.description}
                    >
                        <View style={styles.markerContainer}>
                            <View style={[styles.marker, styles.destinationMarker]}>
                                <MaterialIcons name="home" size={20} color="white" />
                            </View>
                        </View>
                    </Marker>

                    {/* Driver Marker */}
                    <Marker
                        coordinate={locations.driver}
                        title={locations.driver.title}
                        description={locations.driver.description}
                    >
                        <View style={styles.markerContainer}>
                            <View style={[styles.marker, styles.driverMarker]}>
                                <MaterialIcons name="delivery-dining" size={20} color="white" />
                            </View>
                        </View>
                    </Marker>

                    {/* Route Line */}
                    <Polyline
                        coordinates={[locations.restaurant, locations.driver, locations.destination]}
                        strokeColor="#ec7f13"
                        strokeWidth={3}
                        lineDashPattern={[10, 10]}
                    />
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

            <ScrollView
                style={styles.content}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.contentContainer}
            >
                {/* Delivery Partner Info */}
                <View style={styles.deliveryPartnerCard}>
                    <View style={styles.deliveryPartnerHeader}>
                        <View style={styles.driverInfo}>
                            <View style={styles.driverAvatar}>
                                {deliveryInfo.deliveryPartner.avatar ? (
                                    <Image
                                        source={{ uri: deliveryInfo.deliveryPartner.avatar }}
                                        style={styles.avatarImage}
                                    />
                                ) : (
                                    <MaterialIcons name="person" size={24} color="white" />
                                )}
                            </View>
                            <View style={styles.driverDetails}>
                                <Text style={styles.driverName}>{deliveryInfo.deliveryPartner.name}</Text>
                                <View style={styles.driverRating}>
                                    <MaterialIcons name="star" size={14} color="#fbbf24" />
                                    <Text style={styles.ratingText}>{deliveryInfo.deliveryPartner.rating}</Text>
                                    <Text style={styles.vehicleText}> • {deliveryInfo.deliveryPartner.vehicle}</Text>
                                </View>
                            </View>
                        </View>
                        <Text style={styles.plateText}>{deliveryInfo.deliveryPartner.plate}</Text>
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
                        {deliveryInfo.items.map(renderOrderItem)}
                    </View>

                    <View style={styles.orderTotal}>
                        <Text style={styles.totalLabel}>Total</Text>
                        <Text style={styles.totalAmount}>${deliveryInfo.total.toFixed(2)}</Text>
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

                {/* Bottom Spacer */}
                <View style={styles.bottomSpacer} />
            </ScrollView>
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
    homeButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
    },
    mapContainer: {
        height: SCREEN_HEIGHT * 0.4,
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
    driverMarker: {
        backgroundColor: '#10b981',
    },
    content: {
        flex: 1,
    },
    contentContainer: {
        paddingBottom: 20,
    },
    deliveryPartnerCard: {
        backgroundColor: '#2a2016',
        marginHorizontal: 16,
        marginTop: 16,
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.05)',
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
        overflow: 'hidden',
    },
    avatarImage: {
        width: '100%',
        height: '100%',
        borderRadius: 24,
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
        marginHorizontal: 16,
        marginTop: 12,
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.05)',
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
        alignItems: 'center',
        gap: 12,
    },
    itemImage: {
        width: 40,
        height: 40,
        borderRadius: 8,
    },
    itemDetails: {
        flex: 1,
    },
    itemName: {
        color: '#9ca3af',
        fontSize: 14,
        fontWeight: '400',
    },
    itemQuantity: {
        color: '#ec7f13',
        fontSize: 12,
        fontWeight: '600',
        marginTop: 2,
    },
    itemPrice: {
        color: 'white',
        fontSize: 14,
        fontWeight: '600',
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
        marginHorizontal: 16,
        marginTop: 12,
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.05)',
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
    bottomSpacer: {
        height: 20,
    },
});