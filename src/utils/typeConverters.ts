import { FirestoreOrder, FirestoreOrderItem } from '../services/firebase/orders';
import { Order, OrderItem } from '../types';

export const convertOrderItemToFirestore = (item: OrderItem): FirestoreOrderItem => {
    return {
        menuItemId: item.menuItemId,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        specialInstructions: item.customizations?.notes
    };
};

export const convertOrderItemFromFirestore = (item: FirestoreOrderItem): OrderItem => {
    return {
        id: item.menuItemId,
        menuItemId: item.menuItemId,
        name: item.name,
        quantity: item.quantity,
        price: item.price,
        total: item.price * item.quantity,
        customizations: item.specialInstructions ? {
            notes: item.specialInstructions,
            sides: [],
            drinks: [],
            extras: [],
            removedIngredients: []
        } : undefined
    };
};

export const convertOrderToFirestore = (order: Order): FirestoreOrder => {
    const now = new Date();
    return {
        id: order.id,
        orderNumber: order.orderNumber,
        customerName: order.userName,
        customerEmail: order.userEmail,
        customerPhone: order.userPhone,
        type: order.type,
        items: order.items.map(convertOrderItemToFirestore),
        subtotal: order.subtotal,
        tax: order.tax,
        total: order.total,
        status: order.status,
        tableNumber: order.tableNumber,
        deliveryAddress: order.address ?
            `${order.address.street}, ${order.address.city}, ${order.address.postalCode}` :
            undefined,
        notes: order.specialInstructions,
        createdAt: order.createdAt instanceof Date ? order.createdAt : new Date(order.createdAt),
        updatedAt: order.updatedAt instanceof Date ? order.updatedAt : new Date(order.updatedAt),
    };
};

export const convertOrderFromFirestore = (firestoreOrder: FirestoreOrder): Order => {
    return {
        id: firestoreOrder.id,
        orderNumber: firestoreOrder.orderNumber,
        userId: '',
        userName: firestoreOrder.customerName,
        userEmail: firestoreOrder.customerEmail || '',
        userPhone: firestoreOrder.customerPhone || '',
        items: firestoreOrder.items.map(convertOrderItemFromFirestore),
        subtotal: firestoreOrder.subtotal,
        tax: firestoreOrder.tax,
        deliveryFee: 0,
        discount: 0,
        total: firestoreOrder.total,
        currency: 'ZAR',
        status: firestoreOrder.status,
        statusHistory: [],
        type: firestoreOrder.type,
        tableNumber: firestoreOrder.tableNumber,
        deliveryInstructions: firestoreOrder.deliveryAddress,
        paymentMethod: 'cash',
        paymentStatus: 'pending',
        specialInstructions: firestoreOrder.notes,
        estimatedDelivery: new Date(Date.now() + 30 * 60000),
        createdAt: firestoreOrder.createdAt,
        updatedAt: firestoreOrder.updatedAt,
    };
};