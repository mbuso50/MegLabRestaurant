import {
    collection,
    doc,
    getDocs,
    getDoc,
    addDoc,
    updateDoc,
    deleteDoc,
    query,
    where,
    orderBy,
    Timestamp,
    serverTimestamp,
    onSnapshot,
    DocumentData,
    QuerySnapshot,
} from 'firebase/firestore';
import { db } from '../../config/firebase';
import { OrderStatus, OrderType } from '../../types/common';

// Remove local definitions and use central types
export interface FirestoreOrderItem {
    menuItemId: string;
    name: string;
    quantity: number;
    price: number;
    specialInstructions?: string;
}

export interface FirestoreOrder {
    id: string;
    orderNumber: string;
    customerName: string;
    customerPhone?: string;
    customerEmail?: string;
    type: OrderType;
    tableNumber?: string;
    deliveryAddress?: string;
    platform?: string;
    items: FirestoreOrderItem[];
    subtotal: number;
    tax: number;
    total: number;
    status: OrderStatus;
    notes?: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface CreateFirestoreOrderData {
    customerName: string;
    customerPhone?: string;
    customerEmail?: string;
    type: OrderType;
    tableNumber?: string;
    deliveryAddress?: string;
    platform?: string;
    items: FirestoreOrderItem[];
    subtotal: number;
    tax: number;
    total: number;
    notes?: string;
}

export interface UpdateFirestoreOrderData {
    status?: OrderStatus;
    notes?: string;
}

// Generate unique order number
const generateOrderNumber = (): string => {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000);
    return `ORD-${timestamp}-${random}`;
};

// Orders Collection Reference
const ordersCollection = collection(db, 'orders');

// CRUD Operations

// Create a new order
export const createOrder = async (orderData: CreateFirestoreOrderData): Promise<FirestoreOrder> => {
    try {
        const orderNumber = generateOrderNumber();
        const now = serverTimestamp();

        const orderWithMetadata = {
            ...orderData,
            orderNumber,
            status: 'pending' as OrderStatus,
            createdAt: now,
            updatedAt: now,
        };

        const docRef = await addDoc(ordersCollection, orderWithMetadata);

        return {
            id: docRef.id,
            ...orderData,
            orderNumber,
            status: 'pending',
            createdAt: new Date(),
            updatedAt: new Date(),
        };
    } catch (error) {
        console.error('Error creating order:', error);
        throw error;
    }
};

// Get all orders with optional filtering
export const getOrders = async (filters?: {
    status?: OrderStatus;
    type?: OrderType;
    startDate?: Date;
    endDate?: Date;
}): Promise<FirestoreOrder[]> => {
    try {
        let q = query(ordersCollection, orderBy('createdAt', 'desc'));

        if (filters?.status) {
            q = query(q, where('status', '==', filters.status));
        }

        if (filters?.type) {
            q = query(q, where('type', '==', filters.type));
        }

        const querySnapshot = await getDocs(q);

        return querySnapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                ...data,
                createdAt: data.createdAt?.toDate() || new Date(),
                updatedAt: data.updatedAt?.toDate() || new Date(),
            } as FirestoreOrder;
        });
    } catch (error) {
        console.error('Error fetching orders:', error);
        throw error;
    }
};

// Get a single order by ID
export const getOrder = async (orderId: string): Promise<FirestoreOrder | null> => {
    try {
        const docRef = doc(db, 'orders', orderId);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
            const data = docSnap.data();
            return {
                id: docSnap.id,
                ...data,
                createdAt: data.createdAt?.toDate() || new Date(),
                updatedAt: data.updatedAt?.toDate() || new Date(),
            } as FirestoreOrder;
        } else {
            return null;
        }
    } catch (error) {
        console.error('Error fetching order:', error);
        throw error;
    }
};

// Update an order
export const updateOrder = async (
    orderId: string,
    updateData: UpdateFirestoreOrderData
): Promise<void> => {
    try {
        const docRef = doc(db, 'orders', orderId);

        await updateDoc(docRef, {
            ...updateData,
            updatedAt: serverTimestamp(),
        });
    } catch (error) {
        console.error('Error updating order:', error);
        throw error;
    }
};

// Update order status
export const updateOrderStatus = async (
    orderId: string,
    status: OrderStatus
): Promise<void> => {
    try {
        const docRef = doc(db, 'orders', orderId);

        await updateDoc(docRef, {
            status,
            updatedAt: serverTimestamp(),
        });
    } catch (error) {
        console.error('Error updating order status:', error);
        throw error;
    }
};

// Delete an order
export const deleteOrder = async (orderId: string): Promise<void> => {
    try {
        const docRef = doc(db, 'orders', orderId);
        await deleteDoc(docRef);
    } catch (error) {
        console.error('Error deleting order:', error);
        throw error;
    }
};

// Real-time subscription to orders
export const subscribeToOrders = (
    onUpdate: (orders: FirestoreOrder[]) => void,
    filters?: {
        status?: OrderStatus;
        type?: OrderType;
    }
) => {
    try {
        let q = query(ordersCollection, orderBy('createdAt', 'desc'));

        if (filters?.status) {
            q = query(q, where('status', '==', filters.status));
        }

        if (filters?.type) {
            q = query(q, where('type', '==', filters.type));
        }

        const unsubscribe = onSnapshot(q, (querySnapshot: QuerySnapshot<DocumentData>) => {
            const orders = querySnapshot.docs.map(doc => {
                const data = doc.data();
                return {
                    id: doc.id,
                    ...data,
                    createdAt: data.createdAt?.toDate() || new Date(),
                    updatedAt: data.updatedAt?.toDate() || new Date(),
                } as FirestoreOrder;
            });
            onUpdate(orders);
        });

        return unsubscribe;
    } catch (error) {
        console.error('Error subscribing to orders:', error);
        throw error;
    }
};

// Get real-time orders count by status
export const getOrdersCountByStatus = async (): Promise<Record<OrderStatus, number>> => {
    try {
        const counts: Partial<Record<OrderStatus, number>> = {};

        // Get all status values from enum
        const statuses: OrderStatus[] = [
            'pending', 'confirmed', 'preparing', 'ready',
            'delivering', 'delivered', 'cancelled'
        ];

        for (const status of statuses) {
            const q = query(ordersCollection, where('status', '==', status));
            const querySnapshot = await getDocs(q);
            counts[status] = querySnapshot.size;
        }

        // Fill missing statuses with 0
        const completeCounts: Record<OrderStatus, number> = {
            'pending': counts.pending || 0,
            'confirmed': counts.confirmed || 0,
            'preparing': counts.preparing || 0,
            'ready': counts.ready || 0,
            'delivering': counts.delivering || 0,
            'delivered': counts.delivered || 0,
            'cancelled': counts.cancelled || 0,
        };

        return completeCounts;
    } catch (error) {
        console.error('Error getting orders count:', error);
        throw error;
    }
};

// Get today's orders
export const getTodaysOrders = async (): Promise<FirestoreOrder[]> => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const q = query(
            ordersCollection,
            where('createdAt', '>=', Timestamp.fromDate(today)),
            where('createdAt', '<', Timestamp.fromDate(tomorrow)),
            orderBy('createdAt', 'desc')
        );

        const querySnapshot = await getDocs(q);

        return querySnapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                ...data,
                createdAt: data.createdAt?.toDate() || new Date(),
                updatedAt: data.updatedAt?.toDate() || new Date(),
            } as FirestoreOrder;
        });
    } catch (error) {
        console.error('Error fetching today\'s orders:', error);
        throw error;
    }
};

// Export types
export type { OrderStatus, OrderType };