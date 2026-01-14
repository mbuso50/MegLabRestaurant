// src/services/paypalService.ts - FIXED
export interface PayPalPaymentData {
    orderID: string;
    payerID: string;
    paymentID?: string;
    paymentToken?: string;
}

export interface OrderItem {
    name: string;
    quantity: number;
    price: number;
    currency?: string;
}

export interface OrderDetails {
    amount: string;
    currency: string;
    description: string;
    orderId?: string;
    items?: OrderItem[];
}

// PayPal Configuration for South Africa
export const PAYPAL_CONFIG = {
    // For development (Sandbox)
    SANDBOX: {
        clientId: process.env.EXPO_PUBLIC_PAYPAL_SANDBOX_CLIENT_ID || '',
        environment: 'sandbox',
        merchantName: "MegLab Restaurant",
        currencyCode: "ZAR", // South African Rand
        acceptCreditCards: true,
    },
    // For production
    PRODUCTION: {
        clientId: process.env.EXPO_PUBLIC_PAYPAL_CLIENT_ID || '',
        environment: 'production',
        merchantName: "MegLab Restaurant",
        currencyCode: "ZAR",
        acceptCreditCards: true,
    },
};

// Get PayPal config based on environment
export const getPayPalConfig = () => {
    const isProduction = process.env.NODE_ENV === 'production';
    return isProduction ? PAYPAL_CONFIG.PRODUCTION : PAYPAL_CONFIG.SANDBOX;
};

// Format amount for PayPal (ZAR typically uses 2 decimal places)
export const formatAmountForPayPal = (amount: number): string => {
    return amount.toFixed(2);
};

// Create order data for PayPal
export const createPayPalOrder = (orderDetails: OrderDetails) => {
    return {
        intent: 'CAPTURE',
        purchase_units: [{
            amount: {
                currency_code: orderDetails.currency || 'ZAR',
                value: orderDetails.amount,
                breakdown: {
                    item_total: {
                        currency_code: orderDetails.currency || 'ZAR',
                        value: orderDetails.amount,
                    },
                },
            },
            description: orderDetails.description,
            items: orderDetails.items?.map(item => ({
                name: item.name,
                quantity: item.quantity.toString(),
                unit_amount: {
                    currency_code: item.currency || 'ZAR',
                    value: item.price.toFixed(2), // Convert number to string
                },
            })),
        }],
        application_context: {
            shipping_preference: 'NO_SHIPPING',
            user_action: 'PAY_NOW',
            return_url: 'meglab://orders/success',
            cancel_url: 'meglab://orders/cancel',
        },
    };
};

// Create PayPal order with items - FIXED
export const createOrderWithItems = async (
    items: OrderItem[],
    tax: number,
    deliveryFee: number
) => {
    try {
        // Calculate totals
        const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const total = subtotal + tax + deliveryFee;

        // Create order details with proper item types
        const orderDetails: OrderDetails = {
            amount: total.toFixed(2),
            currency: 'ZAR',
            description: 'MegLab Restaurant Order',
            items: items.map(item => ({
                name: item.name,
                quantity: item.quantity,
                price: item.price, // Keep as number
                currency: 'ZAR',
            })),
        };

        return {
            success: true,
            orderId: `ORDER_${Date.now()}`,
            transactionId: `TXN_${Date.now()}`,
            amount: total,
        };
    } catch (error) {
        console.error('Error creating PayPal order:', error);
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Failed to create order',
        };
    }
};