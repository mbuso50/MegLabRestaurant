// setupDatabase.ts
import * as admin from 'firebase-admin';
import * as dotenv from 'dotenv';
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';

// Load environment variables
dotenv.config();

console.log('🚀 Starting MegLab Restaurant Database Setup');
console.log('='.repeat(50));

// Initialize Firebase Admin with service account
const serviceAccountPath = join(process.cwd(), 'serviceAccountKey.json');

if (!existsSync(serviceAccountPath)) {
    console.error('❌ serviceAccountKey.json not found!');
    console.log('\n💡 Create one from:');
    console.log('   Firebase Console → Project Settings → Service Accounts → Generate New Private Key');
    process.exit(1);
}

try {
    const serviceAccount = JSON.parse(readFileSync(serviceAccountPath, 'utf8'));
    console.log('✅ Loaded service account');

    // Initialize Firebase Admin
    if (!admin.apps.length) {
        admin.initializeApp({
            credential: admin.credential.cert(serviceAccount)
        });
    }

    console.log('✅ Firebase Admin initialized');
} catch (error: any) {
    console.error('❌ Failed to initialize Firebase Admin:', error.message);
    process.exit(1);
}

const db = admin.firestore();
console.log('📁 Firestore connected');

// ==================== DATA DEFINITIONS ====================

interface User {
    uid: string;
    email: string;
    displayName: string;
    firstName: string;
    lastName: string;
    phone: string;
    role: 'user' | 'admin';
    address: {
        street: string;
        suburb: string;
        city: string;
        province: string;
        postalCode: string;
        label: string;
        isDefault: boolean;
    };
    createdAt: admin.firestore.Timestamp;
    updatedAt: admin.firestore.Timestamp;
}

interface Address {
    id: string;
    userId: string;
    label: string;
    street: string;
    suburb: string;
    city: string;
    province: string;
    postalCode: string;
    isDefault: boolean;
    icon: string;
    createdAt: admin.firestore.Timestamp;
    updatedAt: admin.firestore.Timestamp;
}

interface PaymentMethod {
    id: string;
    userId: string;
    type: string;
    last4: string;
    expiry: string;
    cardholderName: string;
    isDefault: boolean;
    icon: string;
    createdAt: admin.firestore.Timestamp;
    updatedAt: admin.firestore.Timestamp;
}

interface MenuItem {
    id: string;
    name: string;
    description: string;
    price: number;
    category: string;
    imageUrl: string;
    province: string;
    isAvailable: boolean;
    rating: number;
    preparationTime: number;
    calories: number;
    createdAt: admin.firestore.Timestamp;
    updatedAt: admin.firestore.Timestamp;
}

interface Category {
    id: string;
    name: string;
    icon: string;
    order: number;
    createdAt: admin.firestore.Timestamp;
    updatedAt: admin.firestore.Timestamp;
}

const TEST_USERS: Omit<User, 'createdAt' | 'updatedAt'>[] = [
    {
        uid: 'test_user_regular',
        email: 'user@example.com',
        displayName: 'Regular User',
        firstName: 'Regular',
        lastName: 'User',
        phone: '+27 11 123 4567',
        role: 'user',
        address: {
            street: '123 Main Street',
            suburb: 'Sandton',
            city: 'Johannesburg',
            province: 'Gauteng',
            postalCode: '2196',
            label: 'Home',
            isDefault: true
        }
    },
    {
        uid: 'test_admin_user',
        email: 'admin@example.com',
        displayName: 'Admin User',
        firstName: 'Admin',
        lastName: 'User',
        phone: '+27 21 987 6543',
        role: 'admin',
        address: {
            street: '45 Admin Avenue',
            suburb: 'City Centre',
            city: 'Cape Town',
            province: 'Western Cape',
            postalCode: '8001',
            label: 'Work',
            isDefault: true
        }
    }
];

const getSampleAddresses = (userId: string): Omit<Address, 'createdAt' | 'updatedAt'>[] => [
    {
        id: `${userId}_addr_1`,
        userId,
        label: 'Home',
        street: '123 Main Street',
        suburb: 'Sandton',
        city: 'Johannesburg',
        province: 'Gauteng',
        postalCode: '2196',
        isDefault: true,
        icon: 'home'
    },
    {
        id: `${userId}_addr_2`,
        userId,
        label: 'Work',
        street: '45 Corporate Blvd',
        suburb: 'Rosebank',
        city: 'Johannesburg',
        province: 'Gauteng',
        postalCode: '2196',
        isDefault: false,
        icon: 'work'
    }
];

const getSamplePayments = (userId: string): Omit<PaymentMethod, 'createdAt' | 'updatedAt'>[] => [
    {
        id: `${userId}_pay_1`,
        userId,
        type: 'Visa',
        last4: '4242',
        expiry: '12/25',
        cardholderName: 'TEST USER',
        isDefault: true,
        icon: 'credit-card'
    },
    {
        id: `${userId}_pay_2`,
        userId,
        type: 'Mastercard',
        last4: '8899',
        expiry: '09/24',
        cardholderName: 'TEST USER',
        isDefault: false,
        icon: 'credit-card'
    }
];

const MENU_ITEMS: Omit<MenuItem, 'createdAt' | 'updatedAt'>[] = [
    {
        id: 'menu_cape_malay_curry',
        name: 'Cape Malay Curry',
        description: 'Traditional Cape Malay spices with tender lamb',
        price: 89.99,
        category: 'Traditional',
        imageUrl: 'https://images.unsplash.com/photo-1585937421612-70ca003675ed?w=800&auto=format&fit=crop',
        province: 'Western Cape',
        isAvailable: true,
        rating: 4.8,
        preparationTime: 25,
        calories: 450
    },
    {
        id: 'menu_bunny_chow',
        name: 'Bunny Chow',
        description: 'Authentic Durban curry in a bread bowl',
        price: 65.50,
        category: 'Traditional',
        imageUrl: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&auto=format&fit=crop',
        province: 'KwaZulu-Natal',
        isAvailable: true,
        rating: 4.9,
        preparationTime: 20,
        calories: 380
    }
];

const CATEGORIES: Omit<Category, 'createdAt' | 'updatedAt'>[] = [
    { id: 'cat_traditional', name: 'Traditional', icon: '🍛', order: 1 },
    { id: 'cat_street_food', name: 'Street Food', icon: '🌭', order: 2 },
    { id: 'cat_desserts', name: 'Desserts', icon: '🍰', order: 3 },
];

// ==================== SETUP FUNCTIONS ====================

async function setupDatabase() {
    console.log('\n📦 Creating database collections...');

    const batch = db.batch();
    let documentCount = 0;
    const timestamp = admin.firestore.Timestamp.now();

    try {
        // 1. Create users
        console.log('👥 Creating users...');
        for (const user of TEST_USERS) {
            const userRef = db.collection('users').doc(user.uid);
            batch.set(userRef, {
                ...user,
                createdAt: timestamp,
                updatedAt: timestamp
            });
            documentCount++;
            console.log(`   Created user: ${user.email}`);
        }

        // 2. Create addresses
        console.log('📍 Creating addresses...');
        for (const user of TEST_USERS) {
            const addresses = getSampleAddresses(user.uid);
            for (const address of addresses) {
                const addressRef = db.collection('addresses').doc(address.id);
                batch.set(addressRef, {
                    ...address,
                    createdAt: timestamp,
                    updatedAt: timestamp
                });
                documentCount++;
            }
        }

        // 3. Create payments
        console.log('💳 Creating payment methods...');
        for (const user of TEST_USERS) {
            const payments = getSamplePayments(user.uid);
            for (const payment of payments) {
                const paymentRef = db.collection('payments').doc(payment.id);
                batch.set(paymentRef, {
                    ...payment,
                    createdAt: timestamp,
                    updatedAt: timestamp
                });
                documentCount++;
            }
        }

        // 4. Create menu items
        console.log('🍽️ Creating menu items...');
        for (const item of MENU_ITEMS) {
            const menuRef = db.collection('menuItems').doc(item.id);
            batch.set(menuRef, {
                ...item,
                createdAt: timestamp,
                updatedAt: timestamp
            });
            documentCount++;
            console.log(`   Created menu item: ${item.name}`);
        }

        // 5. Create categories
        console.log('📁 Creating categories...');
        for (const category of CATEGORIES) {
            const categoryRef = db.collection('categories').doc(category.id);
            batch.set(categoryRef, {
                ...category,
                createdAt: timestamp,
                updatedAt: timestamp
            });
            documentCount++;
            console.log(`   Created category: ${category.name}`);
        }

        // Commit the batch
        console.log('💾 Saving to Firestore...');
        await batch.commit();

        console.log('\n✅ Database setup completed successfully!');
        console.log('='.repeat(50));
        console.log(`📊 Total documents created: ${documentCount}`);
        console.log('\n📋 Collections created:');
        console.log('   • users (2 documents)');
        console.log('   • addresses (4 documents)');
        console.log('   • payments (4 documents)');
        console.log('   • menuItems (2 documents)');
        console.log('   • categories (3 documents)');
        console.log('\n👤 Test user: user@example.com (password: any)');
        console.log('👑 Admin user: admin@example.com (password: any)');
        console.log('\n🔗 Check Firebase Console:');
        console.log('\n🎉 Setup complete!');

    } catch (error: any) {
        console.error('\n❌ Setup failed:', error.message);
        console.error('\n💡 Possible issues:');
        console.error('   1. Firestore might not be enabled');
        console.error('   2. Service account might not have permissions');
        console.error('   3. Network connection issue');

        // Check if Firestore is enabled
        try {
            await db.listCollections();
            console.log('✅ Firestore is accessible');
        } catch (checkError: any) {
            console.error('❌ Cannot access Firestore:', checkError.message);
            console.log('\n📋 Enable Firestore:');
            console.log('   1. Go to Firebase Console');
            console.log('   2. Click "Firestore Database" in left menu');
            console.log('   3. Click "Create Database"');
            console.log('   4. Choose "Start in test mode"');
            console.log('   5. Select location and click "Enable"');
        }
        throw error;
    }
}

// ==================== EXECUTE ====================

setupDatabase()
    .then(() => {
        console.log('\n✨ Setup completed!');
        console.log('\n📱 Now run your app:');
        console.log('   npx expo start');
        process.exit(0);
    })
    .catch((error) => {
        console.error('\n💥 Setup failed');
        process.exit(1);
    });