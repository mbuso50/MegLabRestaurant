import { BaseFirestoreService } from './BaseFirestoreService';
import { FirestoreOrder } from '../types/firestore';
import { COLLECTIONS } from '../types/firestore';
import { OrderType } from '../types/common';
import {
    query as firestoreQuery,
    where,
    orderBy,
    QueryConstraint
} from 'firebase/firestore';
import { CreateOrderData, OrderItem } from './validatedFirestore.types';

export class OrderService extends BaseFirestoreService<FirestoreOrder> {
    protected collectionName = COLLECTIONS.ORDERS;

    private generateOrderNumber(): string {
        const timestamp = Date.now().toString().slice(-6);
        const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
        return `ORD${timestamp}${random}`;
    }

    private calculateOrderAmounts(items: OrderItem[], deliveryFee: number = 50) {
        const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const tax = parseFloat((subtotal * 0.15).toFixed(2));
        const total = subtotal + tax + deliveryFee;

        return {
            subtotal: parseFloat(subtotal.toFixed(2)),
            tax,
            deliveryFee,
            total: parseFloat(total.toFixed(2)),
        };
    }

    protected toFirestore(data: Omit<FirestoreOrder, 'id'>): any {
        return {
            ...data,
            currency: 'ZAR',
        };
    }

    protected fromFirestore(docData: any, id: string): FirestoreOrder {
        return {
            id,
            type: docData.type || 'delivery',
            orderNumber: docData.orderNumber,
            userId: docData.userId,
            userName: docData.userName,
            userEmail: docData.userEmail,
            userPhone: docData.userPhone || '',
            items: docData.items || [],
            subtotal: docData.subtotal || 0,
            tax: docData.tax || 0,
            deliveryFee: docData.deliveryFee || 0,
            discount: docData.discount || 0,
            total: docData.finalAmount || docData.total || 0,
            currency: 'ZAR',
            status: docData.status || 'pending',
            statusHistory: docData.statusHistory || [],
            address: docData.address,
            deliveryInstructions: docData.deliveryInstructions || docData.specialInstructions,
            paymentMethod: docData.paymentMethod,
            paymentStatus: docData.paymentStatus || 'pending',
            paymentId: docData.paymentId,
            specialInstructions: docData.specialInstructions,
            estimatedDelivery: docData.estimatedDelivery?.toDate?.() || docData.estimatedDelivery || new Date(),
            actualDelivery: docData.actualDelivery?.toDate?.() || docData.actualDelivery,
            preparationTime: docData.preparationTime,
            createdAt: docData.createdAt?.toDate?.() || docData.createdAt || new Date(),
            updatedAt: docData.updatedAt?.toDate?.() || docData.updatedAt || new Date(),
        } as FirestoreOrder;
    }

    async createOrder(orderData: CreateOrderData): Promise<FirestoreOrder & { formattedTotal: string }> {
        const orderNumber = this.generateOrderNumber();
        const amounts = this.calculateOrderAmounts(orderData.items, 50);

        // Calculate total for each item
        const itemsWithTotals = orderData.items.map(item => ({
            ...item,
            total: item.price * item.quantity
        }));

        const firestoreData: Omit<FirestoreOrder, 'id'> = {
            orderNumber,
            type: orderData.type || 'delivery', // Only use type property
            userId: orderData.userId,
            userName: orderData.userName,
            userEmail: orderData.userEmail,
            userPhone: orderData.userPhone || '',
            items: itemsWithTotals,
            subtotal: amounts.subtotal,
            tax: amounts.tax,
            deliveryFee: amounts.deliveryFee,
            discount: 0,
            total: amounts.total,
            currency: 'ZAR',
            status: 'pending',
            statusHistory: [{ status: 'pending', timestamp: new Date() }],
            address: orderData.address,
            deliveryInstructions: orderData.specialInstructions,
            paymentMethod: orderData.paymentMethod,
            paymentStatus: 'pending',
            specialInstructions: orderData.specialInstructions,
            estimatedDelivery: new Date(Date.now() + 45 * 60000),
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        const result = await this.create(firestoreData);

        return {
            ...result,
            formattedTotal: `R${amounts.total.toFixed(2)}`
        };
    }

    async getByUserId(userId: string): Promise<(FirestoreOrder & { formattedTotal: string })[]> {
        const constraints: QueryConstraint[] = [
            where('userId', '==', userId),
            orderBy('createdAt', 'desc')
        ];

        const orders = await this.getAll(constraints);

        return orders.map(order => ({
            ...order,
            formattedTotal: `R${order.total.toFixed(2)}`
        }));
    }

    async updateStatus(id: string, status: string): Promise<boolean> {
        await this.update(id, { status } as any);
        return true;
    }
}