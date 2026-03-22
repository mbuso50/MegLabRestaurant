import { BaseFirestoreService } from './BaseFirestoreService';
import { Order, CreateOrderData, OrderItem } from '../types/order';
import { COLLECTIONS } from '../types/firestore';
import { where, orderBy } from 'firebase/firestore';
import { validateOrder } from '../validation/order';

export class OrderService extends BaseFirestoreService<Order> {
    protected collectionName = COLLECTIONS.ORDERS;

    private generateOrderNumber(): string {
        const timestamp = Date.now().toString().slice(-6);
        const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
        return `ORD${timestamp}${random}`;
    }

    private calculateOrderAmounts(items: OrderItem[]) {
        const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const tax = subtotal * 0.15; // 15% VAT
        const deliveryFee = 50; // R50 delivery fee
        const total = subtotal + tax + deliveryFee;

        return {
            subtotal: parseFloat(subtotal.toFixed(2)),
            tax: parseFloat(tax.toFixed(2)),
            deliveryFee,
            total: parseFloat(total.toFixed(2)),
        };
    }

    protected toFirestore(data: Omit<Order, 'id'>): any {
        return {
            ...data,
            currency: 'ZAR',
        };
    }

    protected fromFirestore(docData: any, id: string): Order {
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
            total: docData.total || 0,
            currency: 'ZAR',
            status: docData.status || 'pending',
            statusHistory: docData.statusHistory || [],
            address: docData.address,
            deliveryInstructions: docData.deliveryInstructions,
            paymentMethod: docData.paymentMethod || 'cash',
            paymentStatus: docData.paymentStatus || 'pending',
            paymentId: docData.paymentId,
            specialInstructions: docData.specialInstructions,
            estimatedDelivery: docData.estimatedDelivery?.toDate?.() || new Date(),
            actualDelivery: docData.actualDelivery?.toDate?.(),
            preparationTime: docData.preparationTime,
            createdAt: docData.createdAt?.toDate?.() || new Date(),
            updatedAt: docData.updatedAt?.toDate?.() || new Date(),
        };
    }

    async createOrder(orderData: CreateOrderData): Promise<Order> {
        // Convert tableNumber to number if it exists
        const validationData = {
            ...orderData,
            tableNumber: orderData.tableNumber ? parseInt(orderData.tableNumber, 10) : undefined,
        };

        const validation = validateOrder(validationData);
        if (!validation.isValid) {
            throw new Error(JSON.stringify(validation.errors));
        }

        const orderNumber = this.generateOrderNumber();
        const amounts = this.calculateOrderAmounts(orderData.items);

        const firestoreData: Omit<Order, 'id'> = {
            orderNumber,
            type: orderData.type,
            userId: orderData.userId,
            userName: orderData.userName,
            userEmail: orderData.userEmail,
            userPhone: orderData.userPhone,
            items: orderData.items,
            subtotal: amounts.subtotal,
            tax: amounts.tax,
            deliveryFee: amounts.deliveryFee,
            discount: 0,
            total: amounts.total,
            currency: 'ZAR',
            status: 'pending',
            statusHistory: [{ status: 'pending', timestamp: new Date() }],
            address: orderData.address,
            deliveryInstructions: orderData.deliveryInstructions,
            paymentMethod: orderData.paymentMethod,
            paymentStatus: 'pending',
            specialInstructions: orderData.specialInstructions,
            estimatedDelivery: new Date(Date.now() + 45 * 60000),
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        return await this.create(firestoreData);
    }

    async getByUserId(userId: string): Promise<Order[]> {
        return this.getAll([
            where('userId', '==', userId),
            orderBy('createdAt', 'desc'),
        ]);
    }

    async updateStatus(orderId: string, status: string): Promise<Order> {
        return this.update(orderId, {
            status,
            updatedAt: new Date(),
        } as Partial<Order>);
    }
}