import { BaseFirestoreService } from './BaseFirestoreService';
import { FirestoreMenuItem } from '../types/firestore';
import { COLLECTIONS } from '../types/firestore';
import {
    query as firestoreQuery,
    where,
    orderBy,
    QueryConstraint
} from 'firebase/firestore';

export class MenuService extends BaseFirestoreService<FirestoreMenuItem> {
    protected collectionName = COLLECTIONS.MENU_ITEMS;

    protected toFirestore(data: Omit<FirestoreMenuItem, 'id'>): any {
        return {
            ...data,
            price: parseFloat(data.price.toFixed(2)),
            available: data.available ?? true,
            featured: data.featured ?? false,
        };
    }

    protected fromFirestore(docData: any, id: string): FirestoreMenuItem {
        return {
            id,
            ...docData,
            createdAt: docData.createdAt?.toDate?.() || docData.createdAt || new Date(),
            updatedAt: docData.updatedAt?.toDate?.() || docData.updatedAt || new Date(),
        } as FirestoreMenuItem;
    }

    async getByCategory(category: string): Promise<FirestoreMenuItem[]> {
        const constraints: QueryConstraint[] = [
            where('category', '==', category),
            where('available', '==', true),
            orderBy('name')
        ];
        return this.getAll(constraints);
    }

    async getFeatured(): Promise<FirestoreMenuItem[]> {
        const constraints: QueryConstraint[] = [
            where('featured', '==', true),
            where('available', '==', true),
            orderBy('popularity', 'desc')
        ];
        return this.getAll(constraints);
    }
}