import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import React from 'react';
import OrderHistoryScreen from '../(orders)/OrderHistoryScreen';
import SearchAndFilter from '../(shared)/SearchAndFilter';
import CartFlow from './CartFlow';
import HomeScreen from './HomeScreen';
import ProfileScreen from './ProfileScreen';

const Tab = createBottomTabNavigator();

export default function HomeTabs() {
    return (
        <Tab.Navigator>
            <Tab.Screen name="Home" component={HomeScreen} />
            <Tab.Screen name="Search" component={SearchAndFilter} />
            <Tab.Screen name="Cart" component={CartFlow} />
            <Tab.Screen name="Orders" component={OrderHistoryScreen} />
            <Tab.Screen name="Profile" component={ProfileScreen} />
        </Tab.Navigator>
    );
}
