import { BaseFirestoreService } from './BaseFirestoreService';
import { FirestoreUser } from '../types/firestore';
import { COLLECTIONS } from '../types/firestore';
import { where, QueryConstraint } from 'firebase/firestore';

export class UserService extends BaseFirestoreService<FirestoreUser> {
    protected collectionName = COLLECTIONS.USERS;

    protected toFirestore(data: Omit<FirestoreUser, 'id'>): any {
        return {
            ...data,
            isActive: data.isActive ?? true,
            preferredCurrency: 'ZAR',
        };
    }

    protected fromFirestore(docData: any, id: string): FirestoreUser {
        return {
            id,
            ...docData,
            createdAt: docData.createdAt?.toDate?.() || docData.createdAt || new Date(),
            updatedAt: docData.updatedAt?.toDate?.() || docData.updatedAt || new Date(),
        } as FirestoreUser;
    }

    async isAdmin(uid: string): Promise<boolean> {
        const user = await this.get(uid);
        return user?.role === 'admin';
    }

    async getByEmail(email: string): Promise<FirestoreUser | null> {
        const constraints: QueryConstraint[] = [
            where('email', '==', email)
        ];

        const users = await this.getAll(constraints);
        return users[0] || null;
    }
}