// scripts/populateTestOrders.js
const admin = require('firebase-admin');
const serviceAccount = require('../serviceAccountKey.json');

// Initialize Firebase Admin
admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

// Test order data
const testOrders = [
    {
        orderNumber: `ML-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}${String(new Date().getDate()).padStart(2, '0')}-1001`,
        customerId: 'fbvLTeOxFvXfKlAqwFUNW5qR3B63', // From your logs
        customerName: 'Mbuso Mulaudzi',
        customerEmail: 'mbuso.mulaudzi50@gmail.com',
        customerPhone: '+27 83 814 4071',

        status: 'delivered',
        type: 'delivery',

        items: [
            {
                menuItemId: 'burger-001',
                name: 'MegLab Classic Burger',
                price: 89.99,
                quantity: 2,
                image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400',
                description: 'Juicy beef patty with cheese and special sauce',
                category: 'Burgers'
            },
            {
                menuItemId: 'fries-001',
                name: 'Crispy Fries',
                price: 29.99,
                quantity: 1,
                image: 'https://images.unsplash.com/photo-1576107232684-1279f390859f?w=400',
                description: 'Golden crispy potato fries',
                category: 'Sides'
            }
        ],

        subtotal: 209.97,
        tax: 31.50,
        deliveryFee: 49.99,
        total: 291.46,
        currency: 'ZAR',

        deliveryAddress: {
            street: '215 August Street',
            city: 'Johannesburg',
            postalCode: '2000',
            country: 'South Africa'
        },

        restaurantName: 'MegLab Restaurant',
        restaurantAddress: '456 Food Street, Johannesburg, 2000',
        restaurantPhone: '+27 11 987 6543',

        paymentMethod: 'credit-card',
        paymentStatus: 'completed',

        estimatedDelivery: admin.firestore.Timestamp.fromDate(new Date(Date.now() - 24 * 60 * 60000)),
        estimatedPreparation: 20,

        notes: 'Please include extra napkins',
        specialInstructions: 'No onions on the burger',

        driverInfo: {
            name: 'John Driver',
            phone: '+27 82 123 4567',
            vehicle: 'Toyota Corolla - CA 123-456'
        },

        createdAt: admin.firestore.Timestamp.fromDate(new Date(Date.now() - 2 * 24 * 60 * 60000)), // 2 days ago
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
    },
    {
        orderNumber: `ML-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}${String(new Date().getDate()).padStart(2, '0')}-1002`,
        customerId: 'fbvLTeOxFvXfKlAqwFUNW5qR3B63',
        customerName: 'Mbuso Mulaudzi',
        customerEmail: 'mbuso.mulaudzi50@gmail.com',
        customerPhone: '+27 83 814 4071',

        status: 'preparing',
        type: 'delivery',

        items: [
            {
                menuItemId: 'pizza-001',
                name: 'Margherita Pizza',
                price: 129.99,
                quantity: 1,
                image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400',
                description: 'Classic tomato and mozzarella pizza',
                category: 'Pizza',
                size: 'Large',
                toppings: ['Extra cheese', 'Basil']
            },
            {
                menuItemId: 'drink-001',
                name: 'Coca-Cola',
                price: 19.99,
                quantity: 2,
                image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=400',
                description: '500ml Coca-Cola',
                category: 'Drinks'
            }
        ],

        subtotal: 169.97,
        tax: 25.50,
        deliveryFee: 49.99,
        total: 245.46,
        currency: 'ZAR',

        deliveryAddress: {
            street: '215 August Street',
            city: 'Johannesburg',
            postalCode: '2000',
            country: 'South Africa'
        },

        restaurantName: 'MegLab Restaurant',
        restaurantAddress: '456 Food Street, Johannesburg, 2000',
        restaurantPhone: '+27 11 987 6543',

        paymentMethod: 'cash',
        paymentStatus: 'pending',

        estimatedDelivery: admin.firestore.Timestamp.fromDate(new Date(Date.now() + 45 * 60000)), // 45 minutes from now
        estimatedPreparation: 15,

        notes: 'Please call when arriving',

        createdAt: admin.firestore.Timestamp.fromDate(new Date(Date.now() - 30 * 60000)), // 30 minutes ago
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
    },
    {
        orderNumber: `ML-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}${String(new Date().getDate()).padStart(2, '0')}-1003`,
        customerId: 'fbvLTeOxFvXfKlAqwFUNW5qR3B63',
        customerName: 'Mbuso Mulaudzi',
        customerEmail: 'mbuso.mulaudzi50@gmail.com',
        customerPhone: '+27 83 814 4071',

        status: 'cancelled',
        type: 'pickup',

        items: [
            {
                menuItemId: 'pasta-001',
                name: 'Spaghetti Bolognese',
                price: 79.99,
                quantity: 1,
                image: 'https://images.unsplash.com/photo-1621996346565-e3dbc353d2c5?w=400',
                description: 'Classic Italian pasta with meat sauce',
                category: 'Pasta'
            }
        ],

        subtotal: 79.99,
        tax: 12.00,
        deliveryFee: 0,
        total: 91.99,
        currency: 'ZAR',

        restaurantName: 'MegLab Restaurant',
        restaurantAddress: '456 Food Street, Johannesburg, 2000',
        restaurantPhone: '+27 11 987 6543',

        paymentMethod: 'credit-card',
        paymentStatus: 'refunded',

        estimatedPreparation: 10,

        notes: 'Customer cancelled order',

        createdAt: admin.firestore.Timestamp.fromDate(new Date(Date.now() - 3 * 24 * 60 * 60000)), // 3 days ago
        updatedAt: admin.firestore.Timestamp.fromDate(new Date(Date.now() - 3 * 24 * 60 * 60000 + 10 * 60000)) // 10 minutes later
    }
];

async function populateTestOrders() {
    try {
        console.log('🚀 Starting to populate test orders...');

        const ordersCollection = db.collection('orders');

        // Clear existing test orders (optional)
        console.log('🗑️ Clearing existing orders...');
        const snapshot = await ordersCollection.get();
        const batch = db.batch();
        snapshot.docs.forEach(doc => {
            batch.delete(doc.ref);
        });
        await batch.commit();
        console.log(`✅ Cleared ${snapshot.size} existing orders`);

        // Add new test orders
        console.log('📝 Adding new test orders...');

        for (const order of testOrders) {
            const docRef = await ordersCollection.add(order);
            console.log(`✅ Added order: ${order.orderNumber} (ID: ${docRef.id})`);
        }

        console.log('🎉 Successfully populated test orders!');
        console.log('\n📊 Test orders created:');
        testOrders.forEach((order, index) => {
            console.log(`${index + 1}. ${order.orderNumber} - ${order.status} - R${order.total.toFixed(2)}`);
        });

        console.log('\n🔍 You can now:');
        console.log('1. Run your React Native app');
        console.log('2. Go to Order History');
        console.log('3. See real orders with different statuses!');

        process.exit(0);

    } catch (error) {
        console.error('❌ Error populating orders:', error);
        process.exit(1);
    }
}

populateTestOrders();