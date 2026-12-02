import { initializeApp } from 'firebase/app';
import { getAuth, connectAuthEmulator } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore';
import { getStorage, connectStorageEmulator } from 'firebase/storage';

export const useEmulators = import.meta.env.VITE_USE_EMULATORS === 'true';

const env = import.meta.env;
const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY || (useEmulators ? 'demo-api-key' : ''),
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || (useEmulators ? 'demo-certhub.firebaseapp.com' : ''),
  projectId: env.VITE_FIREBASE_PROJECT_ID || (useEmulators ? 'demo-certhub' : ''),
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || (useEmulators ? 'demo-certhub.appspot.com' : ''),
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: env.VITE_FIREBASE_APP_ID || (useEmulators ? 'demo-app' : ''),
};

const REQUIRED_KEYS = ['apiKey', 'authDomain', 'projectId', 'storageBucket', 'appId'];

/** Chaves obrigatórias ausentes (o app mostra uma tela de configuração). */
export const missingConfig = REQUIRED_KEYS.filter((key) => !firebaseConfig[key]);
export const isFirebaseConfigured = missingConfig.length === 0;

export const sharedFileEndpoint = env.VITE_SHARED_FILE_ENDPOINT || '/api/shared-file';

let app = null;
let auth = null;
let db = null;
let storage = null;

if (isFirebaseConfigured) {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  storage = getStorage(app);

  if (useEmulators) {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
    connectFirestoreEmulator(db, '127.0.0.1', 8080);
    connectStorageEmulator(storage, '127.0.0.1', 9199);
  }
}

export { app, auth, db, storage };
