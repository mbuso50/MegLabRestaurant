import Constants from 'expo-constants';
import { Platform } from 'react-native';

const extra = Constants.expoConfig?.extra || {};

export const AppConfig = {
  name: extra.appName || 'MegLab Restaurant',
  version: extra.appVersion || '1.0.0',
  url: extra.appUrl || 'https://meglabrestaurant.com',
  apiUrl: extra.apiUrl || 'https://api.meglabrestaurant.com',

  // Environment flags
  isDevelopment: __DEV__,
  isProduction: !__DEV__,
  isStaging: extra.environment === 'staging',

  // Features
  features: {
    enablePayments: true,
    enableNotifications: true,
    enableAnalytics: true,
    enableOfflineMode: true,
  },

  // API settings
  api: {
    timeout: 30000,
    retries: 3,
    baseUrl: extra.apiBaseUrl || 'https://api.meglabrestaurant.com/api/v1',
  },

  // Cache settings
  cache: {
    defaultTTL: 300, // 5 minutes
    userDataTTL: 1800, // 30 minutes
    menuTTL: 900, // 15 minutes
  },

  // UI settings
  ui: {
    animationDuration: 300,
    debounceDelay: 300,
    refreshInterval: 60000, // 1 minute
  },
};

export const validateAppConfig = () => {
  const warnings: string[] = [];

  if (!AppConfig.name) warnings.push('App name is not set');
  if (!AppConfig.url) warnings.push('App URL is not set');

  if (warnings.length > 0 && __DEV__) {
    console.warn('⚠️ App configuration warnings:', warnings);
  }

  return { isValid: warnings.length === 0, warnings };
};

export const isWeb = Platform.OS === 'web';
export const isIOS = Platform.OS === 'ios';
export const isAndroid = Platform.OS === 'android';
export const isMobile = isIOS || isAndroid;

if (__DEV__) {
  validateAppConfig();
  console.log('📱 App Configuration Loaded:', {
    name: AppConfig.name,
    version: AppConfig.version,
    environment: AppConfig.isDevelopment ? 'Development' : AppConfig.isStaging ? 'Staging' : 'Production',
    platform: Platform.OS,
    isMobile: isMobile,
    isWeb: isWeb,
  });
}

export default AppConfig;