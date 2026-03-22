// src/types/env.d.ts
declare module '@env' {
  export const FIREBASE_API_KEY: string;
  export const FIREBASE_AUTH_DOMAIN: string;
  export const FIREBASE_PROJECT_ID: string;
  export const FIREBASE_STORAGE_BUCKET: string;
  export const FIREBASE_MESSAGING_SENDER_ID: string;
  export const FIREBASE_APP_ID: string;
  export const FIREBASE_MEASUREMENT_ID: string;
  
  export const PAYPAL_SANDBOX_CLIENT_ID: string;
  export const PAYPAL_SANDBOX_SECRET_KEY: string;
  export const PAYPAL_SANDBOX_BUSINESS_EMAIL: string;
  export const PAYPAL_SANDBOX_BUSINESS_PASSWORD: string;
  export const PAYPAL_SANDBOX_BUYER_EMAIL: string;
  export const PAYPAL_SANDBOX_BUYER_PASSWORD: string;
  
  export const PAYPAL_LIVE_CLIENT_ID: string;
  export const PAYPAL_LIVE_SECRET_KEY: string;
  export const PAYPAL_LIVE_WEBHOOK_ID: string;
  
  export const USE_PAYPAL_SANDBOX: string;
  export const APP_NAME: string;
  export const APP_VERSION: string;
  export const APP_URL: string;
  export const API_URL: string;
  export const NODE_ENV: string;
}