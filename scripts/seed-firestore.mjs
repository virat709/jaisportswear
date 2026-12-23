/**
 * One-time seed (Firestore-only by default): write the catalog to the Firestore
 * `products` collection keeping the local image paths (/products/<file>.webp).
 * Re-running overwrites the same docs.
 *
 * Usage:  npm run seed             Firestore only (images stay local files)
 *         npm run seed -- --storage   ALSO upload photos to Firebase Storage and
 *                                     store their download URLs (future upgrade path)
 * Needs:  .env.local filled in and a Firestore database created in the Firebase
 *         console. Run it while Firestore is in test-mode rules, then publish
 *         the strict rules from firestore.rules.
 */
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc } from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

// Minimal .env.local loader (no dotenv dependency).
const envPath = join(root, '.env.local');
if (!existsSync(envPath)) {
  console.error('Missing .env.local — copy .env.local.example to .env.local and fill in your Firebase config.');
  process.exit(1);
}
for (const line of readFileSync(envPath, 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
  if (m && !line.trim().startsWith('#')) process.env[m[1]] = (m[2] || '').replace(/^["']|["']$/g, '');
}

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};
if (!firebaseConfig.apiKey || !firebaseConfig.projectId) {
  console.error('Firebase config missing in .env.local (NEXT_PUBLIC_FIREBASE_API_KEY / PROJECT_ID required).');
  process.exit(1);
}

// data/products.js is an ES module in a CommonJS package; load its array by
// evaluating the file with `export` stripped (it is pure data, no side effects).
const productsSource = readFileSync(join(root, 'data', 'products.js'), 'utf8')
  .replace(/export\s+const/g, 'const');
const { products } = new Function(`${productsSource}\nreturn { products };`)();

const withStorage = process.argv.includes('--storage');

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const storage = withStorage ? getStorage(app) : null;

console.log(
  `Seeding ${products.length} products to project "${firebaseConfig.projectId}"` +
    `${withStorage ? ' (with Storage uploads)' : ' (Firestore only, local image paths)'}...`
);

for (const product of products) {
  let image = product.image; // default: local path like /products/track-pants.webp

  if (withStorage) {
    const fileName = `${product.image.split('/').pop()}`; // e.g. track-pants.webp
    const localPath = join(root, 'public', 'products', fileName);
    if (!existsSync(localPath)) {
      console.error(`Missing local image: ${localPath}`);
      process.exit(1);
    }
    const bytes = readFileSync(localPath);
    const storageRef = ref(storage, `products/${fileName}`);
    await uploadBytes(storageRef, bytes, { contentType: 'image/webp' });
    image = await getDownloadURL(storageRef);
  }

  // Merge (not replace) and omit stock/costPrice so re-seeding never wipes live
  // inventory, costs or offers. Absent stock = untracked until the first approved buy.
  await setDoc(doc(db, 'products', String(product.id)), { ...product, image }, { merge: true });
  console.log(`  ${product.id}. ${product.name} -> ${image}`);
}

console.log('Done. Firestore "products" collection is seeded.');
process.exit(0);
