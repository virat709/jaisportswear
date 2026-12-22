import { initializeApp } from 'firebase/app';
import { getAnalytics, isSupported } from 'firebase/analytics';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// Config comes from .env.local (see .env.local.example). Never hard-code keys here.
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

// The app must keep working (with local fallback data) before Firebase is configured.
export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId
);

let app = null;
let auth = null;
let db = null;
let storage = null;
let analytics = null;

if (isFirebaseConfigured) {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  storage = getStorage(app);

  // Analytics is browser-only and optional; initialise it lazily and never let it break the app.
  if (typeof window !== 'undefined' && firebaseConfig.measurementId) {
    isSupported()
      .then((supported) => {
        if (supported) analytics = getAnalytics(app);
      })
      .catch(() => {});
  }
}

// DEV PREVIEW (local testing only): when NEXT_PUBLIC_DEV_PREVIEW=true in .env.local,
// the app fakes an owner session so /manager and /owner can be inspected without
// accounts. Firestore rules still deny unauthenticated reads/writes, so preview
// cannot change data. Hard-disabled in production builds (NODE_ENV=production)
// even if the env var is accidentally left enabled.
export const DEV_PREVIEW =
  process.env.NEXT_PUBLIC_DEV_PREVIEW === 'true' && process.env.NODE_ENV === 'development';

// The single fixed owner account (NEXT_PUBLIC_OWNER_EMAIL in .env.local).
// Replace the placeholder there AND in firestore.rules / storage.rules with the real owner email.
export const OWNER_EMAIL = (process.env.NEXT_PUBLIC_OWNER_EMAIL || '').trim().toLowerCase();

export { app, auth, db, storage, analytics };
