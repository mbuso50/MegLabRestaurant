// src/config/paypal.ts
export const PayPalConfig = {
    // Sandbox credentials for development
    sandbox: {
        clientId: 'YOUR_SANDBOX_CLIENT_ID',
        baseUrl: 'https://api.sandbox.paypal.com',
        environment: 'sandbox' as const,
    },
    // Production credentials
    production: {
        clientId: 'YOUR_LIVE_CLIENT_ID',
        baseUrl: 'https://api.paypal.com',
        environment: 'production' as const,
    },
};

export const PayPalEndpoints = {
    createOrder: '/v2/checkout/orders',
    captureOrder: (orderId: string) => `/v2/checkout/orders/${orderId}/capture`,
};

// Use sandbox for development, production for release
export const isProduction = process.env.NODE_ENV === 'production';
export const currentConfig = isProduction ? PayPalConfig.production : PayPalConfig.sandbox;