export interface BaseDocument {
    id: string;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    deletedAt?: Date | string | null;
}

export type WithDates<T extends BaseDocument> = Omit<T, 'createdAt' | 'updatedAt' | 'deletedAt'> & {
    createdAt: Date;
    updatedAt: Date;
    deletedAt?: Date | null;
};