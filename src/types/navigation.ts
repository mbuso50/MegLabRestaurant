import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MenuItem } from './menu';
import { Order } from './order';
import { Address } from './common';

export type RootStackParamList = {
    // Auth Screens
    Welcome: undefined;
    Login: undefined;
    Register: undefined;
    ForgotPassword: undefined;
    ResetPassword: { token: string };

    // User Screens
    Home: undefined;
    Menu: undefined;
    FoodDetail: { itemId: string; item?: MenuItem };
    Category: { categoryId: string; categoryName: string };
    Search: { query?: string };

    // Cart & Checkout
    Cart: undefined;
    Checkout: undefined;
    Payment: { orderTotal: number };
    OrderConfirmation: { orderId: string; orderNumber: string };

    // Order Screens
    OrderHistory: undefined;
    OrderDetail: { orderId: string };
    TrackOrder: { orderId: string };
    PlacingOrder: undefined;

    // Profile Screens
    Profile: undefined;
    EditProfile: undefined;
    AddressBook: undefined;
    AddAddress: { address?: Address };
    AddPaymentMethod: undefined;
    Favorites: undefined;
    Notifications: undefined;

    // Admin Screens
    AdminDashboard: undefined;
    MenuManagement: undefined;
    AddMenuItem: { item?: MenuItem };
    EditMenuItem: { itemId: string };
    OrderManagement: undefined;
    UserManagement: undefined;
    Analytics: undefined;
    Settings: undefined;
};

export type TabParamList = {
    HomeTab: undefined;
    MenuTab: undefined;
    CartTab: undefined;
    OrdersTab: undefined;
    ProfileTab: undefined;
};

export type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
export type TabNavigationProp = NativeStackNavigationProp<TabParamList>;