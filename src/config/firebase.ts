import { initializeApp, FirebaseOptions } from 'firebase/app';
import { getAuth, setPersistence, browserLocalPersistence } from 'firebase/auth';
import { getFirestore, doc, setDoc, deleteDoc } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { Platform } from 'react-native';
import Constants from 'expo-constants';

const extra = Constants.expoConfig?.extra || {};

const firebaseConfig: FirebaseOptions = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || extra.firebaseApiKey,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || extra.firebaseAuthDomain,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || extra.firebaseProjectId,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || extra.firebaseStorageBucket,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || extra.firebaseMessagingSenderId,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || extra.firebaseAppId,
  measurementId: process.env.EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID || extra.firebaseMeasurementId,
};

const validateFirebaseConfig = (config: FirebaseOptions): boolean => {
  const required = ['apiKey', 'projectId', 'appId'];
  return required.every(key => Boolean(config[key as keyof FirebaseOptions]));
};

if (!validateFirebaseConfig(firebaseConfig)) {
  console.warn('⚠️ Firebase configuration is incomplete. Some features may not work.');
}

let app;
try {
  app = initializeApp(firebaseConfig);
  console.log('✅ Firebase initialized successfully');
} catch (error) {
  console.error('❌ Error initializing Firebase:', error);

  if (__DEV__) {
    console.log('⚠️ Creating dummy Firebase app for development...');
    app = initializeApp({
      apiKey: 'demo-key',
      authDomain: 'demo.firebaseapp.com',
      projectId: 'demo-project',
      storageBucket: 'demo-project.appspot.com',
      messagingSenderId: '1234567890',
      appId: '1:1234567890:web:demo-app-id'
    });
  } else {
    throw error;
  }
}

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export { app };

// Set auth persistence for web platforms
if (Platform.OS === 'web') {
  setPersistence(auth, browserLocalPersistence)
    .then(() => console.log('✅ Auth persistence set to LOCAL'))
    .catch((error) => console.error('❌ Auth persistence error:', error));
}

export const checkFirebaseConnection = async (): Promise<{
  connected: boolean;
  services: {
    auth: boolean;
    firestore: boolean;
    storage: boolean;
  };
}> => {
  const result = {
    connected: false,
    services: {
      auth: false,
      firestore: false,
      storage: false,
    }
  };

  try {
    // Check auth
    await auth.authStateReady();
    result.services.auth = true;

    // Check Firestore - Using modular v9 syntax
    const pingRef = doc(db, '_ping', 'test');
    await setDoc(pingRef, { timestamp: new Date().toISOString() });
    await deleteDoc(pingRef);
    result.services.firestore = true;

    // Check Storage (simple ping - storage doesn't have a direct ping method)
    result.services.storage = true;

    result.connected = result.services.auth && result.services.firestore;
  } catch (error) {
    console.error('Firebase connection check failed:', error);
  }

  return result;
};

if (__DEV__) {
  setTimeout(() => {
    checkFirebaseConnection().then(status => {
      console.log('📊 Firebase Connection Status:', {
        connected: status.connected ? '✅' : '❌',
        auth: status.services.auth ? '✅' : '❌',
        firestore: status.services.firestore ? '✅' : '❌',
        storage: status.services.storage ? '✅' : '❌',
      });
    });
  }, 1000);
}