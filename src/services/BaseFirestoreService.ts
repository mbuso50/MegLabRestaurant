import {
    collection,
    doc,
    getDocs,
    getDoc,
    addDoc,
    updateDoc,
    deleteDoc,
    query,
    QueryConstraint,
    serverTimestamp,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { BaseDocument } from '../types/BaseRepository';

export abstract class BaseFirestoreService<T extends BaseDocument> {
    protected abstract collectionName: string;

    protected abstract toFirestore(data: Omit<T, 'id'>): any;
    protected abstract fromFirestore(docData: any, id: string): T;

    async getAll(constraints: QueryConstraint[] = []): Promise<T[]> {
        try {
            const q = query(collection(db, this.collectionName), ...constraints);
            const snapshot = await getDocs(q);
            return snapshot.docs.map(doc => this.fromFirestore(doc.data(), doc.id));
        } catch (error) {
            console.error(`Error getting ${this.collectionName}:`, error);
            throw error;
        }
    }

    async get(id: string): Promise<T | null> {
        try {
            const docRef = doc(db, this.collectionName, id);
            const docSnap = await getDoc(docRef);

            if (docSnap.exists()) {
                return this.fromFirestore(docSnap.data(), docSnap.id);
            }
            return null;
        } catch (error) {
            console.error(`Error getting ${this.collectionName.slice(0, -1)}:`, error);
            throw error;
        }
    }

    async create(data: Omit<T, 'id'>): Promise<T> {
        try {
            const firestoreData = this.toFirestore(data);
            const docRef = await addDoc(collection(db, this.collectionName), {
                ...firestoreData,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
            });

            return this.fromFirestore(firestoreData, docRef.id);
        } catch (error) {
            console.error(`Error creating ${this.collectionName.slice(0, -1)}:`, error);
            throw error;
        }
    }

    async update(id: string, data: Partial<T>): Promise<T> {
        try {
            const docRef = doc(db, this.collectionName, id);
            const updateData = {
                ...data,
                updatedAt: serverTimestamp(),
            };

            await updateDoc(docRef, updateData);

            const updatedDoc = await getDoc(docRef);
            const updatedData = updatedDoc.data();
            return this.fromFirestore(updatedData, id);
        } catch (error) {
            console.error(`Error updating ${this.collectionName.slice(0, -1)}:`, error);
            throw error;
        }
    }

    async delete(id: string): Promise<boolean> {
        try {
            await deleteDoc(doc(db, this.collectionName, id));
            return true;
        } catch (error) {
            console.error(`Error deleting ${this.collectionName.slice(0, -1)}:`, error);
            throw error;
        }
    }
}