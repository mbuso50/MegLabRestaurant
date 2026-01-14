// scripts/simpleTestOrders.js
const admin = require('firebase-admin');

// You need to get your service account key
// Go to Firebase Console > Project Settings > Service Accounts > Generate New Private Key
// Save it as serviceAccountKey.json in your project root

const serviceAccount = require('../serviceAccountKey.json');

admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function createSimpleTestOrder() {
    try {
        console.log('Creating test order...');

        const order = {
            orderNumber: `ML-${Date.now()}`,
            customerId: 'fbvLTeOxFvXfKlAqwFUNW5qR3B63',
            customerName: 'Mbuso Mulaudzi',
            customerEmail: 'mbuso.mulaudzi50@gmail.com',
            customerPhone: '+27 83 814 4071',
            status: 'pending',
            items: [
                {
                    menuItemId: 'item1',
                    name: 'Test Burger',
                    price: 89.99,
                    quantity: 2
                }
            ],
            subtotal: 179.98,
            tax: 27.00,
            deliveryFee: 49.99,
            total: 256.97,
            deliveryAddress: '215 August Street, Johannesburg',
            paymentMethod: 'cash',
            paymentStatus: 'pending',
            restaurantName: 'MegLab Restaurant',
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
            updatedAt: admin.firestore.FieldValue.serverTimestamp()
        };

        const docRef = await db.collection('orders').add(order);
        console.log(`✅ Order created with ID: ${docRef.id}`);
        console.log(`📋 Order number: ${order.orderNumber}`);

    } catch (error) {
        console.error('Error:', error);
    }
}

createSimpleTestOrder();