import { BaseFirestoreService } from './BaseFirestoreService';
import { MenuItem } from '../types/menu';
import { COLLECTIONS } from '../types/firestore';
import { where, orderBy } from 'firebase/firestore';
import { validateMenuItem } from '../validation/menu';

export class MenuService extends BaseFirestoreService<MenuItem> {
    protected collectionName = COLLECTIONS.MENU_ITEMS;

    protected toFirestore(data: Omit<MenuItem, 'id'>): any {
        // Convert to validation format
        const validationData = {
            name: data.name,
            description: data.description || '',
            price: data.price,
            category: data.category,
            isAvailable: data.available,
            preparationTime: data.preparationTime || 15,
            ingredients: data.ingredients || [],
            allergens: data.allergens || [],
        };

        const validation = validateMenuItem(validationData);
        if (!validation.isValid) {
            throw new Error(JSON.stringify(validation.errors));
        }

        return {
            ...data,
            price: parseFloat(data.price.toFixed(2)),
            available: data.available ?? true,
            featured: data.featured ?? false,
            // Ensure only one image property goes to Firestore
            imageUrl: data.image, // Map image to imageUrl for Firestore
            image: undefined, // Remove duplicate
        };
    }

    protected fromFirestore(docData: any, id: string): MenuItem {
        // Use imageUrl from Firestore as image in your app
        const imageUrl = docData.imageUrl || docData.image || '';

        return {
            id,
            name: docData.name,
            description: docData.description || '',
            price: docData.price,
            category: docData.category,
            available: docData.available ?? true,
            featured: docData.featured ?? false,
            image: imageUrl,
            imageUrl: imageUrl,
            preparationTime: docData.preparationTime || 15,
            ingredients: docData.ingredients || [],
            allergens: docData.allergens || [],
            tags: docData.tags || [],
            dietaryInfo: docData.dietaryInfo || {},
            customizable: docData.customizable || false,
            popularity: docData.popularity || 0,
            rating: docData.rating || 0,
            ratingCount: docData.ratingCount || 0,
            orderCount: docData.orderCount || 0,
            calories: docData.calories,
            createdAt: docData.createdAt?.toDate?.() || new Date(),
            updatedAt: docData.updatedAt?.toDate?.() || new Date(),
        };
    }

    async getByCategory(category: string): Promise<MenuItem[]> {
        return this.getAll([
            where('category', '==', category),
            where('available', '==', true),
            orderBy('name'),
        ]);
    }

    async getFeatured(): Promise<MenuItem[]> {
        return this.getAll([
            where('featured', '==', true),
            where('available', '==', true),
            orderBy('popularity', 'desc'),
        ]);
    }

    async search(queryString: string): Promise<MenuItem[]> {
        const allItems = await this.getAll([where('available', '==', true)]);
        const searchLower = queryString.toLowerCase();

        return allItems.filter(item =>
            item.name.toLowerCase().includes(searchLower) ||
            item.description.toLowerCase().includes(searchLower) ||
            item.category.toLowerCase().includes(searchLower)
        );
    }
}