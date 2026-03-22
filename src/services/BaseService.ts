import { StorageService } from './StorageService';

export abstract class BaseService<T> {
    protected storage: StorageService;
    protected abstract storageKey: string;

    constructor() {
        this.storage = StorageService.getInstance();
    }

    async getCached(): Promise<T | null> {
        return await this.storage.get<T>(this.storageKey);
    }

    async cache(data: T): Promise<void> {
        await this.storage.set(this.storageKey, data);
    }

    async clearCache(): Promise<void> {
        await this.storage.remove(this.storageKey);
    }

    protected validateData(data: any): boolean {
        return data !== null && data !== undefined;
    }

    protected handleError(error: any, context: string): never {
        console.error(`Error in ${context}:`, error);
        throw new Error(`${context}: ${error.message || 'Unknown error'}`);
    }
}