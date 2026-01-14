import { db } from '../config/firebase';
import { collection, getDocs } from 'firebase/firestore';

export const checkDatabaseStructure = async () => {
    console.log('🔍 Checking database structure...');

    const collections = ['orders', 'menuItems', 'users'];
    const results: any = {};

    for (const colName of collections) {
        try {
            const colRef = collection(db, colName);
            const snapshot = await getDocs(colRef);
            results[colName] = {
                count: snapshot.size,
                firstDoc: snapshot.docs[0]?.data() || 'No documents'
            };
            console.log(` ${colName}: ${snapshot.size} documents`);
        } catch (error: any) {
            results[colName] = {
                error: error.message,
                code: error.code
            };
            console.error(` ${colName}: ${error.message}`);
        }
    }

    return results;
};