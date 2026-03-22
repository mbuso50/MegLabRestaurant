import Constants from 'expo-constants';

const extra = Constants.expoConfig?.extra || {};

export interface PayPalConfigType {
  clientId: string;
  secretKey: string;
  baseUrl: string;
  environment: 'sandbox' | 'production';
  businessEmail?: string;
  businessPassword?: string;
  buyerEmail?: string;
  buyerPassword?: string;
}

export const loadPayPalConfig = () => {
  const useSandbox = process.env.EXPO_PUBLIC_USE_PAYPAL_SANDBOX === 'true' ||
    extra.usePayPalSandbox === true ||
    extra.usePayPalSandbox === 'true';

  const sandboxConfig: PayPalConfigType = {
    clientId: process.env.EXPO_PUBLIC_PAYPAL_SANDBOX_CLIENT_ID ||
      extra.paypalSandboxClientId || '',
    secretKey: process.env.EXPO_PUBLIC_PAYPAL_SANDBOX_SECRET_KEY ||
      extra.paypalSandboxSecretKey || '',
    baseUrl: 'https://api.sandbox.paypal.com',
    environment: 'sandbox',
    businessEmail: process.env.EXPO_PUBLIC_PAYPAL_SANDBOX_BUSINESS_EMAIL ||
      extra.paypalSandboxBusinessEmail,
    businessPassword: process.env.EXPO_PUBLIC_PAYPAL_SANDBOX_BUSINESS_PASSWORD ||
      extra.paypalSandboxBusinessPassword,
    buyerEmail: process.env.EXPO_PUBLIC_PAYPAL_SANDBOX_BUYER_EMAIL ||
      extra.paypalSandboxBuyerEmail,
    buyerPassword: process.env.EXPO_PUBLIC_PAYPAL_SANDBOX_BUYER_PASSWORD ||
      extra.paypalSandboxBuyerPassword,
  };

  const productionConfig: PayPalConfigType = {
    clientId: process.env.EXPO_PUBLIC_PAYPAL_LIVE_CLIENT_ID ||
      extra.paypalLiveClientId || '',
    secretKey: process.env.EXPO_PUBLIC_PAYPAL_LIVE_SECRET_KEY ||
      extra.paypalLiveSecretKey || '',
    baseUrl: 'https://api.paypal.com',
    environment: 'production',
  };

  const currentConfig = useSandbox ? sandboxConfig : productionConfig;

  return {
    sandbox: sandboxConfig,
    production: productionConfig,
    currentConfig,
    isProduction: !useSandbox,
    useSandbox,
  };
};

export const PayPalConfig = loadPayPalConfig();

export const PayPalEndpoints = {
  createOrder: '/v2/checkout/orders',
  getOrder: (orderId: string) => `/v2/checkout/orders/${orderId}`,
  captureOrder: (orderId: string) => `/v2/checkout/orders/${orderId}/capture`,
  authorizePayment: (authorizationId: string) => `/v2/payments/authorizations/${authorizationId}`,
  capturePayment: (authorizationId: string) => `/v2/payments/authorizations/${authorizationId}/capture`,
  getAccessToken: '/v1/oauth2/token',
};

export const getPayPalHeaders = (accessToken?: string) => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'PayPal-Request-Id': `meglab-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
  };

  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  }

  return headers;
};

export const getReactNativePayPalConfig = () => {
  const config = PayPalConfig.currentConfig;

  return {
    clientId: config.clientId,
    environment: config.environment,
    merchantName: 'MegLab Restaurant',
    merchantPrivacyPolicyUri: 'https://meglabrestaurant.com/privacy',
    merchantUserAgreementUri: 'https://meglabrestaurant.com/terms',
    currencyCode: 'ZAR',
    locale: 'en_ZA',
    userAction: 'pay',
    landingPageType: 'login', // 'login' or 'billing'
    shippingPreference: 'NO_SHIPPING', // 'GET_FROM_FILE', 'NO_SHIPPING', 'SET_PROVIDED_ADDRESS'
    ...(config.environment === 'sandbox' && {
      // Additional sandbox-specific options
      sandboxEmail: config.buyerEmail,
      sandboxPassword: config.buyerPassword,
    }),
  };
};

export const validatePayPalConfig = () => {
  const config = PayPalConfig.currentConfig;
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!config.clientId) {
    errors.push('PayPal Client ID is missing');
  }

  if (!config.secretKey) {
    warnings.push('PayPal Secret Key is missing (required for server operations)');
  }

  if (config.environment === 'sandbox') {
    if (!config.businessEmail || !config.businessPassword) {
      warnings.push('Sandbox business credentials not configured');
    }
    if (!config.buyerEmail || !config.buyerPassword) {
      warnings.push('Sandbox buyer credentials not configured');
    }
  }

  const isValid = errors.length === 0;

  if ((!isValid || warnings.length > 0) && __DEV__) {
    console.warn('⚠️ PayPal configuration issues:', { errors, warnings });
  }

  return { isValid, errors, warnings };
};

// Helper functions
export const getPayPalAmountFormat = (amount: number) => {
  return {
    currency_code: 'ZAR',
    value: amount.toFixed(2),
  };
};

export const createPayPalOrderData = (orderData: {
  amount: number;
  description: string;
  customId?: string;
  invoiceId?: string;
}) => {
  return {
    intent: 'CAPTURE',
    purchase_units: [{
      amount: getPayPalAmountFormat(orderData.amount),
      description: orderData.description,
      custom_id: orderData.customId || '',
      invoice_id: orderData.invoiceId || '',
    }],
    application_context: {
      brand_name: 'MegLab Restaurant',
      landing_page: 'LOGIN',
      user_action: 'PAY_NOW',
      return_url: 'https://meglabrestaurant.com/payment/success',
      cancel_url: 'https://meglabrestaurant.com/payment/cancel',
      locale: 'en-ZA',
    },
  };
};

export const currentPayPalConfig = PayPalConfig.currentConfig;
export const isPayPalProduction = PayPalConfig.isProduction;
export const usePayPalSandbox = PayPalConfig.useSandbox;

if (__DEV__) {
  console.log('💳 PayPal Configuration:', {
    environment: PayPalConfig.currentConfig.environment,
    clientIdConfigured: Boolean(PayPalConfig.currentConfig.clientId),
    sandboxMode: PayPalConfig.useSandbox,
  });

  validatePayPalConfig();
}