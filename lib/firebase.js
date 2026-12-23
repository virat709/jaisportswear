import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFunctions } from 'firebase/functions';
import { getStorage } from 'firebase/storage';

// Firebase Auth (+ Storage for future product-photo uploads). Operational data
// lives in Firebase Data Connect (Cloud SQL PostgreSQL) — see lib/dataconnect.js
// and lib/shopData.js. Config comes from .env.local (see .env.local.example).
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

let firebaseApp = null;
let auth = null;
let storage = null;
let functionsClient = null;

if (isFirebaseConfigured) {
  firebaseApp = initializeApp(firebaseConfig);
  auth = getAuth(firebaseApp);
  storage = getStorage(firebaseApp);
  functionsClient = getFunctions(firebaseApp);
}

// DEV PREVIEW (local testing only): when NEXT_PUBLIC_DEV_PREVIEW=true in .env.local,
// the app fakes an owner session so /manager and /owner can be inspected without
// accounts. Data Connect authorization still requires a real signed-in user for
// staff operations, so preview cannot read or write real data. Hard-disabled in
// production builds (NODE_ENV=production) even if the env var is left enabled.
export const DEV_PREVIEW =
  process.env.NEXT_PUBLIC_DEV_PREVIEW === 'true' && process.env.NODE_ENV === 'development';

// The single fixed owner account (NEXT_PUBLIC_OWNER_EMAIL in .env.local).
// Replace the placeholder there AND in firestore.rules/storage.rules with the real owner email.
export const OWNER_EMAIL = (process.env.NEXT_PUBLIC_OWNER_EMAIL || '').trim().toLowerCase();

export { firebaseApp, auth, storage, functionsClient };
