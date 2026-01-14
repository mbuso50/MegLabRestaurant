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
    limit,
    startAfter,
    Timestamp,
    serverTimestamp,
    DocumentData,
    QueryConstraint,
    WithFieldValue,
    QueryDocumentSnapshot,
    DocumentSnapshot,
} from 'firebase/firestore';
import { db } from '../../config/firebase';
import { FirestoreDocument } from '../../schemas/firestore';

import type {
    MenuItem,
    Order,
    UserProfile,
    StaffMember,
    DailyAnalytics,
    AppSettings
} from '../../types/firestore';

// Generic CRUD service
export class FirestoreService<T extends FirestoreDocument> {
    constructor(private collectionName: string) { }

    // ========== CREATE ==========
    async create(data: Omit<T, 'id' | 'createdAt' | 'updatedAt'>): Promise<T> {
        try {
            const now = serverTimestamp();
            const docData = {
                ...data,
                createdAt: now,
                updatedAt: now,
            } as WithFieldValue<DocumentData>;

            const docRef = await addDoc(collection(db, this.collectionName), docData);

            return {
                id: docRef.id,
                ...data,
                createdAt: new Date(),
                updatedAt: new Date(),
            } as T;
        } catch (error) {
            console.error(`Error creating document in ${this.collectionName}:`, error);
            throw error;
        }
    }

    // ========== READ ==========
    async get(id: string): Promise<T | null> {
        try {
            const docRef = doc(db, this.collectionName, id);
            const docSnap = await getDoc(docRef);

            if (docSnap.exists()) {
                const data = docSnap.data();
                return {
                    id: docSnap.id,
                    ...this.convertTimestamps(data),
                } as T;
            }
            return null;
        } catch (error) {
            console.error(`Error getting document ${id} from ${this.collectionName}:`, error);
            throw error;
        }
    }

    async getAll(constraints: QueryConstraint[] = []): Promise<T[]> {
        try {
            const q = query(collection(db, this.collectionName), ...constraints);
            const querySnapshot = await getDocs(q);

            return querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...this.convertTimestamps(doc.data()),
            })) as T[];
        } catch (error) {
            console.error(`Error getting all documents from ${this.collectionName}:`, error);
            throw error;
        }
    }

    // ========== UPDATE ==========
    async update(id: string, data: Partial<Omit<T, 'id' | 'createdAt' | 'updatedAt'>>): Promise<void> {
        try {
            const docRef = doc(db, this.collectionName, id);
            await updateDoc(docRef, {
                ...data,
                updatedAt: serverTimestamp(),
            });
        } catch (error) {
            console.error(`Error updating document ${id} in ${this.collectionName}:`, error);
            throw error;
        }
    }

    // ========== DELETE ==========
    async delete(id: string, softDelete: boolean = true): Promise<void> {
        try {
            if (softDelete) {
                // Soft delete (mark as deleted)
                await this.update(id, { deletedAt: serverTimestamp() } as any);
            } else {
                // Hard delete (permanent)
                const docRef = doc(db, this.collectionName, id);
                await deleteDoc(docRef);
            }
        } catch (error) {
            console.error(`Error deleting document ${id} from ${this.collectionName}:`, error);
            throw error;
        }
    }

    // ========== QUERY HELPERS ==========
    async getByField(field: string, value: any): Promise<T[]> {
        try {
            const q = query(
                collection(db, this.collectionName),
                where(field, '==', value),
                where('deletedAt', '==', null)
            );
            const querySnapshot = await getDocs(q);

            return querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...this.convertTimestamps(doc.data()),
            })) as T[];
        } catch (error) {
            console.error(`Error getting documents by field ${field} from ${this.collectionName}:`, error);
            throw error;
        }
    }

    async getPaginated(
        pageSize: number = 10,
        lastDoc?: QueryDocumentSnapshot<DocumentData>
    ): Promise<{ data: T[]; lastDoc: QueryDocumentSnapshot<DocumentData> | null }> {
        try {
            let constraints: QueryConstraint[] = [
                orderBy('createdAt', 'desc'),
                limit(pageSize)
            ];

            if (lastDoc) {
                constraints.push(startAfter(lastDoc));
            }

            const q = query(collection(db, this.collectionName), ...constraints);
            const querySnapshot = await getDocs(q);

            const data = querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...this.convertTimestamps(doc.data()),
            })) as T[];

            const newLastDoc = querySnapshot.docs[querySnapshot.docs.length - 1] || null;

            return { data, lastDoc: newLastDoc };
        } catch (error) {
            console.error(`Error getting paginated documents from ${this.collectionName}:`, error);
            throw error;
        }
    }

    // ========== UTILITY METHODS ==========
    private convertTimestamps(data: DocumentData): DocumentData {
        const converted: DocumentData = { ...data };

        // Convert Firestore Timestamps to JavaScript Dates
        Object.keys(converted).forEach(key => {
            if (converted[key] instanceof Timestamp) {
                converted[key] = (converted[key] as Timestamp).toDate();
            } else if (converted[key] && typeof converted[key] === 'object') {
                // Recursively convert nested objects
                converted[key] = this.convertTimestamps(converted[key]);
            }
        });

        return converted;
    }

    // ========== BATCH OPERATIONS ==========
    async batchCreate(items: Omit<T, 'id' | 'createdAt' | 'updatedAt'>[]): Promise<T[]> {
        const createdItems: T[] = [];

        // Firestore doesn't have batch add, so we create sequentially
        for (const item of items) {
            try {
                const created = await this.create(item);
                createdItems.push(created);
            } catch (error) {
                console.error(`Error in batch creating item:`, error);
                // Continue with other items
            }
        }

        return createdItems;
    }

    async count(): Promise<number> {
        try {
            const q = query(collection(db, this.collectionName), where('deletedAt', '==', null));
            const snapshot = await getDocs(q);
            return snapshot.size;
        } catch (error) {
            console.error(`Error counting documents in ${this.collectionName}:`, error);
            throw error;
        }
    }
}

// ========== SPECIFIC COLLECTION SERVICES ==========

// Menu Items Service
export const menuItemsService = new FirestoreService<MenuItem>('menuItems');

// Orders Service
export const ordersService = new FirestoreService<Order>('orders');

// Users Service
export const usersService = new FirestoreService<UserProfile>('users');

// Staff Service
export const staffService = new FirestoreService<StaffMember>('staff');

// Analytics Service
export const analyticsService = new FirestoreService<DailyAnalytics>('analytics');

// Settings Service
export const settingsService = new FirestoreService<AppSettings>('settings');