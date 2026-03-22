import { BaseFirestoreService } from './BaseFirestoreService';
import { User } from '../types/user';
import { COLLECTIONS } from '../types/firestore';
import { where, QueryConstraint } from 'firebase/firestore';
import { validateUserProfile } from '../validation/user';

export class UserService extends BaseFirestoreService<User> {
    protected collectionName = COLLECTIONS.USERS;

    protected toFirestore(data: Omit<User, 'id'>): any {
        const validation = validateUserProfile({
            firstName: data.firstName,
            lastName: data.lastName,
            email: data.email,
            phone: data.phone,
        });

        if (!validation.isValid) {
            throw new Error(JSON.stringify(validation.errors));
        }

        return {
            ...data,
            isActive: data.isActive ?? true,
            preferredCurrency: 'ZAR',
            role: data.role || 'customer',
            createdAt: data.createdAt || new Date(),
            updatedAt: new Date(),
        };
    }

    protected fromFirestore(docData: any, id: string): User {
        return {
            id,
            uid: docData.uid || id,
            email: docData.email,
            firstName: docData.firstName,
            lastName: docData.lastName,
            displayName: docData.displayName || `${docData.firstName} ${docData.lastName}`,
            phone: docData.phone,
            role: docData.role || 'customer',
            isActive: docData.isActive !== false,
            preferredCurrency: docData.preferredCurrency || 'ZAR',
            createdAt: docData.createdAt?.toDate?.() || new Date(),
            updatedAt: docData.updatedAt?.toDate?.() || new Date(),
        };
    }

    async isAdmin(uid: string): Promise<boolean> {
        const user = await this.get(uid);
        return user?.role === 'admin';
    }

    async getByEmail(email: string): Promise<User | null> {
        const constraints: QueryConstraint[] = [
            where('email', '==', email)
        ];

        const users = await this.getAll(constraints);
        return users[0] || null;
    }

    async getByPhone(phone: string): Promise<User | null> {
        const constraints: QueryConstraint[] = [
            where('phone', '==', phone)
        ];

        const users = await this.getAll(constraints);
        return users[0] || null;
    }
}