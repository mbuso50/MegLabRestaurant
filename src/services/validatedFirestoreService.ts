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
    QueryConstraint,
    Timestamp,
    serverTimestamp,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import {
    FirestoreMenuItem,
    FirestoreOrder,
    FirestoreUser,
    COLLECTIONS
} from '../types/firestore';
import {
    CreateOrderData,
    MenuItemData,
    OrderData,
    UserData,
    OrderItem
} from './validatedFirestore.types';

const CURRENCY_CONFIG = {
    currency: 'ZAR',
    symbol: 'R',
    taxRate: 0.15,
    decimalPlaces: 2,
} as const;

export const formatZAR = (amount: number): string => {
    return `${CURRENCY_CONFIG.symbol} ${amount.toFixed(CURRENCY_CONFIG.decimalPlaces)}`;
};

export const formatZARWithCommas = (amount: number): string => {
    return `${CURRENCY_CONFIG.symbol} ${amount
        .toFixed(CURRENCY_CONFIG.decimalPlaces)
        .replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
};

export const calculateTax = (subtotal: number): number => {
    return parseFloat((subtotal * CURRENCY_CONFIG.taxRate).toFixed(CURRENCY_CONFIG.decimalPlaces));
};

const generateOrderNumber = (): string => {
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `ORD${timestamp}${random}`;
};

const calculateOrderAmounts = (items: OrderItem[], deliveryFee: number = 50) => {
    const subtotal = items.reduce((sum, item) =>
        sum + (item.price * item.quantity), 0);

    const tax = calculateTax(subtotal);
    const total = subtotal + tax + deliveryFee;

    return {
        subtotal: parseFloat(subtotal.toFixed(CURRENCY_CONFIG.decimalPlaces)),
        tax: parseFloat(tax.toFixed(CURRENCY_CONFIG.decimalPlaces)),
        deliveryFee,
        total: parseFloat(total.toFixed(CURRENCY_CONFIG.decimalPlaces)),
        currency: 'ZAR' as const,
    };
};

const toFirestoreOrder = (data: any, id: string): FirestoreOrder => {
    return {
        id,
        type: data.type || 'standard',
        orderNumber: data.orderNumber,
        userId: data.userId,
        userName: data.userName,
        userEmail: data.userEmail,
        userPhone: data.userPhone || '',
        items: data.items || [],
        subtotal: data.subtotal || 0,
        tax: data.tax || 0,
        deliveryFee: data.deliveryFee || 0,
        discount: data.discount || 0,
        total: data.finalAmount || data.total || 0,
        currency: 'ZAR' as const,
        status: data.status || 'pending',
        statusHistory: data.statusHistory || [],
        orderType: data.orderType,
        tableNumber: data.tableNumber,
        address: data.address,
        deliveryInstructions: data.deliveryInstructions || data.specialInstructions,
        paymentMethod: data.paymentMethod,
        paymentStatus: data.paymentStatus || 'pending',
        paymentId: data.paymentId,
        specialInstructions: data.specialInstructions,
        estimatedDelivery: data.estimatedDelivery?.toDate?.() || data.estimatedDelivery || new Date(),
        actualDelivery: data.actualDelivery?.toDate?.() || data.actualDelivery,
        preparationTime: data.preparationTime,
        createdAt: data.createdAt?.toDate?.() || data.createdAt || new Date(),
        updatedAt: data.updatedAt?.toDate?.() || data.updatedAt || new Date(),
    } as FirestoreOrder;
};

export class FirestoreServices {
    static menuItems = {
        async getAll(constraints: QueryConstraint[] = []): Promise<FirestoreMenuItem[]> {
            try {
                const q = query(collection(db, COLLECTIONS.MENU_ITEMS), ...constraints);
                const snapshot = await getDocs(q);
                return snapshot.docs.map(doc => {
                    const data = doc.data();
                    return {
                        id: doc.id,
                        ...data,
                        createdAt: data.createdAt?.toDate() || new Date(),
                        updatedAt: data.updatedAt?.toDate() || new Date(),
                    } as FirestoreMenuItem;
                });
            } catch (error) {
                console.error('Error getting menu items:', error);
                throw error;
            }
        },

        async get(id: string): Promise<FirestoreMenuItem | null> {
            try {
                const docRef = doc(db, COLLECTIONS.MENU_ITEMS, id);
                const docSnap = await getDoc(docRef);

                if (docSnap.exists()) {
                    const data = docSnap.data();
                    return {
                        id: docSnap.id,
                        ...data,
                        createdAt: data.createdAt?.toDate() || new Date(),
                        updatedAt: data.updatedAt?.toDate() || new Date(),
                    } as FirestoreMenuItem;
                }
                return null;
            } catch (error) {
                console.error('Error getting menu item:', error);
                throw error;
            }
        },

        async create(data: Omit<MenuItemData, 'id'>): Promise<MenuItemData> {
            try {
                const timestamp = serverTimestamp();
                const menuItemData = {
                    ...data,
                    price: parseFloat(data.price.toFixed(CURRENCY_CONFIG.decimalPlaces)),
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                    available: data.available ?? true,
                    featured: data.featured ?? false,
                    tags: data.tags || [],
                    preparationTime: data.preparationTime || 15,
                    popularity: data.popularity || 0,
                };

                const docRef = await addDoc(collection(db, COLLECTIONS.MENU_ITEMS), {
                    ...menuItemData,
                    createdAt: timestamp,
                    updatedAt: timestamp,
                });

                return {
                    id: docRef.id,
                    ...menuItemData,
                } as MenuItemData;
            } catch (error) {
                console.error('Error creating menu item:', error);
                throw error;
            }
        },

        async update(id: string, data: Partial<MenuItemData>): Promise<FirestoreMenuItem> {
            try {
                const docRef = doc(db, COLLECTIONS.MENU_ITEMS, id);
                const updateData: any = {
                    ...data,
                    updatedAt: serverTimestamp(),
                };

                if (data.price !== undefined) {
                    updateData.price = parseFloat(data.price.toFixed(CURRENCY_CONFIG.decimalPlaces));
                }

                await updateDoc(docRef, updateData);

                const updatedDoc = await getDoc(docRef);
                const updatedData = updatedDoc.data();
                return {
                    id,
                    ...updatedData,
                    createdAt: updatedData?.createdAt?.toDate() || new Date(),
                    updatedAt: updatedData?.updatedAt?.toDate() || new Date(),
                } as FirestoreMenuItem;
            } catch (error) {
                console.error('Error updating menu item:', error);
                throw error;
            }
        },

        async delete(id: string): Promise<boolean> {
            try {
                await deleteDoc(doc(db, COLLECTIONS.MENU_ITEMS, id));
                return true;
            } catch (error) {
                console.error('Error deleting menu item:', error);
                throw error;
            }
        },

        async getByCategory(category: string): Promise<FirestoreMenuItem[]> {
            try {
                const q = query(
                    collection(db, COLLECTIONS.MENU_ITEMS),
                    where('category', '==', category),
                    where('available', '==', true),
                    orderBy('name')
                );
                const snapshot = await getDocs(q);
                return snapshot.docs.map(doc => {
                    const data = doc.data();
                    return {
                        id: doc.id,
                        ...data,
                        createdAt: data.createdAt?.toDate() || new Date(),
                        updatedAt: data.updatedAt?.toDate() || new Date(),
                    } as FirestoreMenuItem;
                });
            } catch (error) {
                console.error('Error getting items by category:', error);
                throw error;
            }
        },

        async getFeatured(): Promise<FirestoreMenuItem[]> {
            try {
                const q = query(
                    collection(db, COLLECTIONS.MENU_ITEMS),
                    where('featured', '==', true),
                    where('available', '==', true),
                    orderBy('popularity', 'desc')
                );
                const snapshot = await getDocs(q);
                return snapshot.docs.map(doc => {
                    const data = doc.data();
                    return {
                        id: doc.id,
                        ...data,
                        createdAt: data.createdAt?.toDate() || new Date(),
                        updatedAt: data.updatedAt?.toDate() || new Date(),
                    } as FirestoreMenuItem;
                });
            } catch (error) {
                console.error('Error getting featured items:', error);
                throw error;
            }
        },
    };

    static orders = {
        async create(orderData: CreateOrderData): Promise<FirestoreOrder & { formattedTotal: string }> {
            try {
                const orderNumber = generateOrderNumber();
                const amounts = calculateOrderAmounts(orderData.items, 50);

                const order = {
                    orderNumber,
                    userId: orderData.userId,
                    userName: orderData.userName,
                    userEmail: orderData.userEmail,
                    userPhone: orderData.userPhone || '',
                    items: orderData.items,
                    subtotal: amounts.subtotal,
                    tax: amounts.tax,
                    deliveryFee: amounts.deliveryFee,
                    discount: 0,
                    finalAmount: amounts.total,
                    currency: amounts.currency,
                    status: 'pending',
                    statusHistory: [{ status: 'pending', timestamp: new Date() }],
                    orderType: orderData.orderType,
                    address: orderData.address,
                    deliveryInstructions: orderData.specialInstructions,
                    paymentMethod: orderData.paymentMethod,
                    paymentStatus: 'pending',
                    notes: orderData.notes,
                    specialInstructions: orderData.specialInstructions,
                    estimatedDelivery: new Date(Date.now() + 45 * 60000),
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                };

                const firestoreData = {
                    ...order,
                    type: 'standard',
                    createdAt: serverTimestamp(),
                    updatedAt: serverTimestamp(),
                };

                const docRef = await addDoc(collection(db, COLLECTIONS.ORDERS), firestoreData);

                const firestoreOrder = toFirestoreOrder(firestoreData, docRef.id);
                return {
                    ...firestoreOrder,
                    formattedTotal: formatZAR(order.finalAmount)
                };
            } catch (error) {
                console.error('Error creating order:', error);
                throw error;
            }
        },

        async getAll(constraints: QueryConstraint[] = []): Promise<(FirestoreOrder & { formattedTotal: string })[]> {
            try {
                const q = query(collection(db, COLLECTIONS.ORDERS), ...constraints);
                const snapshot = await getDocs(q);
                return snapshot.docs.map(doc => {
                    const data = doc.data();
                    const firestoreOrder = toFirestoreOrder(data, doc.id);
                    return {
                        ...firestoreOrder,
                        formattedTotal: formatZAR(firestoreOrder.total)
                    };
                });
            } catch (error) {
                console.error('Error getting orders:', error);
                throw error;
            }
        },

        async get(id: string): Promise<(FirestoreOrder & { formattedTotal: string }) | null> {
            try {
                const docRef = doc(db, COLLECTIONS.ORDERS, id);
                const docSnap = await getDoc(docRef);

                if (docSnap.exists()) {
                    const data = docSnap.data();
                    const firestoreOrder = toFirestoreOrder(data, docSnap.id);
                    return {
                        ...firestoreOrder,
                        formattedTotal: formatZAR(firestoreOrder.total)
                    };
                }
                return null;
            } catch (error) {
                console.error('Error getting order:', error);
                throw error;
            }
        },

        async getByUserId(userId: string): Promise<(FirestoreOrder & { formattedTotal: string })[]> {
            try {
                const q = query(
                    collection(db, COLLECTIONS.ORDERS),
                    where('userId', '==', userId),
                    orderBy('createdAt', 'desc')
                );
                const snapshot = await getDocs(q);
                return snapshot.docs.map(doc => {
                    const data = doc.data();
                    const firestoreOrder = toFirestoreOrder(data, doc.id);
                    return {
                        ...firestoreOrder,
                        formattedTotal: formatZAR(firestoreOrder.total)
                    };
                });
            } catch (error) {
                console.error('Error getting user orders:', error);
                throw error;
            }
        },

        async update(id: string, data: Partial<OrderData>): Promise<FirestoreOrder> {
            try {
                const docRef = doc(db, COLLECTIONS.ORDERS, id);
                const updateData = {
                    ...data,
                    updatedAt: serverTimestamp(),
                };
                await updateDoc(docRef, updateData);

                const updatedDoc = await getDoc(docRef);
                const updatedData = updatedDoc.data();
                return toFirestoreOrder(updatedData, id);
            } catch (error) {
                console.error('Error updating order:', error);
                throw error;
            }
        },

        async updateStatus(id: string, status: OrderData['status']): Promise<boolean> {
            try {
                const docRef = doc(db, COLLECTIONS.ORDERS, id);
                await updateDoc(docRef, {
                    status,
                    updatedAt: serverTimestamp(),
                });
                return true;
            } catch (error) {
                console.error('Error updating order status:', error);
                throw error;
            }
        },

        async delete(id: string): Promise<boolean> {
            try {
                await deleteDoc(doc(db, COLLECTIONS.ORDERS, id));
                return true;
            } catch (error) {
                console.error('Error deleting order:', error);
                throw error;
            }
        },
    };

    static users = {
        async get(id: string): Promise<FirestoreUser | null> {
            try {
                const docRef = doc(db, COLLECTIONS.USERS, id);
                const docSnap = await getDoc(docRef);

                if (docSnap.exists()) {
                    const data = docSnap.data();
                    return {
                        id: docSnap.id,
                        ...data,
                        createdAt: data.createdAt?.toDate() || new Date(),
                        updatedAt: data.updatedAt?.toDate() || new Date(),
                    } as FirestoreUser;
                }
                return null;
            } catch (error) {
                console.error('Error getting user:', error);
                throw error;
            }
        },

        async update(id: string, data: Partial<UserData>): Promise<FirestoreUser> {
            try {
                const docRef = doc(db, COLLECTIONS.USERS, id);
                const updateData = {
                    ...data,
                    updatedAt: serverTimestamp(),
                };
                await updateDoc(docRef, updateData);

                const updatedDoc = await getDoc(docRef);
                const updatedData = updatedDoc.data();
                return {
                    id,
                    ...updatedData,
                    createdAt: updatedData?.createdAt?.toDate() || new Date(),
                    updatedAt: updatedData?.updatedAt?.toDate() || new Date(),
                } as FirestoreUser;
            } catch (error) {
                console.error('Error updating user:', error);
                throw error;
            }
        },

        async isAdmin(uid: string): Promise<boolean> {
            try {
                const user = await this.get(uid);
                return user?.role === 'admin';
            } catch (error) {
                console.error('Error checking admin status:', error);
                return false;
            }
        },

        async create(userData: Omit<UserData, 'id'>): Promise<UserData> {
            try {
                const user = {
                    ...userData,
                    preferredCurrency: 'ZAR',
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                };

                const docRef = await addDoc(collection(db, COLLECTIONS.USERS), {
                    ...user,
                    createdAt: serverTimestamp(),
                    updatedAt: serverTimestamp(),
                });
                return {
                    id: docRef.id,
                    ...user,
                } as UserData;
            } catch (error) {
                console.error('Error creating user:', error);
                throw error;
            }
        },
    };
}