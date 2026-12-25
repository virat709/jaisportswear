/**
 * Seed the Firebase Data Connect (Cloud SQL) catalog from data/products.js.
 *
 * Usage:
 *   $env:SEED_EMAIL="jsajaisportswear@gmail.com"; $env:SEED_PASSWORD="..."
 *   npm run seed                    Firestore-free: products only, local image paths
 *   npm run seed -- --storage       also upload photos to Firebase Storage
 *
 * Auth: set SEED_PASSWORD for the real owner account, OR omit it and the
 * script bootstraps a temporary owner-claimed user via serviceAccountKey.json
 * (deleted afterwards). Re-running merges by product
 * id (existing ids are kept; new rows get server-generated UUIDs on insert
 * via the CreateProduct mutation, so prefer running this once on an empty DB).
 */
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

const envPath = join(root, '.env.local');
if (!existsSync(envPath)) {
  console.error('Missing .env.local — copy .env.local.example and fill in your Firebase config.');
  process.exit(1);
}
const env = {};
for (const line of readFileSync(envPath, 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
  if (m && !line.trim().startsWith('#')) env[m[1]] = (m[2] || '').replace(/^["']|["']$/g, '');
}

const email = process.env.SEED_EMAIL || env.NEXT_PUBLIC_OWNER_EMAIL;
const password = process.env.SEED_PASSWORD;

const withStorage = process.argv.includes('--storage');
const projectId = env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
const serviceId = 'jaisportswear-6115e-service';
const location = 'us-east4';
const endpoint = `https://firebasedataconnect.googleapis.com/v1/projects/${projectId}/locations/${location}/services/${serviceId}/connectors/default`;
const connectorPath = `projects/${projectId}/locations/${location}/services/${serviceId}/connectors/default`;

// 1) Get an ID token carrying the owner role claim.
//    Preferred: SEED_PASSWORD env for the real owner account (sign-in REST).
//    Fallback (no password needed): bootstrap a temporary owner-claimed auth
//    user via the Admin SDK service account, sign in as it, delete it at the end.
let idToken = null;
let tempUserUid = null;
let tempAdminAuth = null;

async function signIn(emailArg, passwordArg) {
  const res = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${env.NEXT_PUBLIC_FIREBASE_API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: emailArg, password: passwordArg, returnSecureToken: true }),
    }
  );
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(`Sign-in failed: ${body?.error?.message || res.status}`);
  }
  return body;
}

if (password) {
  const body = await signIn(email, password);
  idToken = body.idToken;
  console.log(`Signed in as ${email} (uid ${body.localId})`);
} else {
  const keyPath = process.env.GOOGLE_APPLICATION_CREDENTIALS || join(root, 'serviceAccountKey.json');
  if (!existsSync(keyPath)) {
    console.error(
      'No SEED_PASSWORD set and no serviceAccountKey.json found. Either set SEED_PASSWORD or place ' +
        'the service account key at the project root (see scripts/set-role-claim.mjs).'
    );
    process.exit(1);
  }
  const { initializeApp, cert } = await import('firebase-admin/app');
  const { getAuth } = await import('firebase-admin/auth');
  initializeApp({ credential: cert(JSON.parse(readFileSync(keyPath, 'utf8'))) });
  tempAdminAuth = getAuth();
  const tempEmail = `seed-${Date.now()}@example.com`;
  const tempPassword = `Seed-${crypto.randomUUID()}!9aA`;
  const created = await tempAdminAuth.createUser({ email: tempEmail, password: tempPassword, emailVerified: true });
  tempUserUid = created.uid;
  await tempAdminAuth.setCustomUserClaims(tempUserUid, { role: 'owner' });
  const body = await signIn(tempEmail, tempPassword);
  idToken = body.idToken;
  console.log(`Bootstrapped temporary owner user ${tempEmail} (uid ${tempUserUid}) for seeding`);
}

async function cleanupTempUser() {
  if (tempUserUid && tempAdminAuth) {
    await tempAdminAuth.deleteUser(tempUserUid).catch(() => {});
    console.log(`Temporary seed user ${tempUserUid} deleted`);
    tempUserUid = null;
  }
}

// 2) Load catalog (products.js is pure data; strip ESM exports to evaluate).
const productsSource = readFileSync(join(root, 'data', 'products.js'), 'utf8')
  .replace(/export\s+const/g, 'const');
const { products } = new Function(`${productsSource}\nreturn { products };`)();

async function gql(query, variables) {
  const opMatch = query.trim().match(/^(query|mutation)\s+(\w+)/);
  const opKind = opMatch?.[1] === 'mutation' ? 'executeMutation' : 'executeQuery';
  const opName = opMatch?.[2];
  const res = await fetch(`${endpoint}:${opKind}?key=${env.NEXT_PUBLIC_FIREBASE_API_KEY}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Firebase-Auth-Token': idToken,
      'x-firebase-gmpid': env.NEXT_PUBLIC_FIREBASE_APP_ID,
    },
    body: JSON.stringify({ name: connectorPath, operationName: opName, variables }),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || body.errors) {
    throw new Error(`GraphQL ${res.status}: ${JSON.stringify(body.errors || body).slice(0, 400)}`);
  }
  return body.data;
}

const CREATE_PRODUCT = `
mutation CreateProduct($id: UUID!, $name: String!, $category: String!, $sport: String!,
  $price: Int!, $oldPrice: Int, $rating: Float, $reviews: Int, $badge: String,
  $description: String, $image: String, $images: [String!], $stock: Int,
  $stockTracked: Boolean!, $offerPrice: Int, $offerLabel: String, $offerStart: Date,
  $offerEnd: Date, $discountPercent: Int, $bogoBuyQty: Int, $bogoGetQty: Int,
  $comboWithId: UUID, $comboPrice: Int, $comboItems: String) {
  product_insert(data: {
    id: $id, name: $name, category: $category, sport: $sport, price: $price,
    oldPrice: $oldPrice, rating: $rating, reviews: $reviews, badge: $badge,
    description: $description, image: $image, images: $images, stock: $stock,
    stockTracked: $stockTracked, offerPrice: $offerPrice, offerLabel: $offerLabel,
    offerStart: $offerStart, offerEnd: $offerEnd, discountPercent: $discountPercent,
    bogoBuyQty: $bogoBuyQty, bogoGetQty: $bogoGetQty,
    comboWith: { id: $comboWithId }, comboPrice: $comboPrice, comboItems: $comboItems
  })
}`;

async function uploadToStorage(fileName) {
  const localPath = join(root, 'public', 'products', fileName);
  if (!existsSync(localPath)) throw new Error(`Missing local image: ${localPath}`);
  const bucket = env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET;
  const res = await fetch(
    `https://firebasestorage.googleapis.com/v0/b/${bucket}/o/${encodeURIComponent(`products/${fileName}`)}?uploadType=media`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${idToken}`, 'Content-Type': 'image/webp' },
      body: readFileSync(localPath),
    }
  );
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Storage upload failed for ${fileName}: ${res.status} ${JSON.stringify(body).slice(0, 300)}`);
  return `https://firebasestorage.googleapis.com/v0/b/${bucket}/o/${encodeURIComponent(`products/${fileName}`)}?alt=media&token=${body.downloadTokens}`;
}

// Duplicate guard: seeding twice would create a second catalog with new UUIDs.
const existing = await gql(
  `query ListProducts { products(limit: 500) { id } }`,
  {}
).catch(() => null);
const existingCount = existing?.products?.length || 0;
if (existingCount > 0 && !process.argv.includes('--force')) {
  console.error(
    `Catalog already has ${existingCount} products. Seeding again would DUPLICATE it with new UUIDs. ` +
      'If you really want to re-seed, pass --force (existing rows are kept; manage duplicates in the console).'
  );
  await cleanupTempUser();
  process.exit(1);
}

console.log(`Seeding ${products.length} products (storage=${withStorage})...`);
for (const product of products) {
  const fileName = `${product.image.split('/').pop()}`;
  const image = withStorage ? await uploadToStorage(fileName) : product.image;
  await gql(CREATE_PRODUCT, {
    // Deterministic UUID from the legacy numeric id (1 -> ...0001): re-seeding is
    // stable and pre-seed local carts (numeric ids) map onto these products.
    id: `00000000-0000-4000-8000-${String(product.id).padStart(12, '0')}`,
    name: product.name,
    category: product.category,
    sport: product.sport,
    price: product.price,
    oldPrice: product.oldPrice ?? null,
    rating: product.rating ?? null,
    reviews: product.reviews ?? null,
    badge: product.badge ?? null,
    description: product.description ?? null,
    image,
    images: [image],
    stock: null,
    stockTracked: false,
    offerPrice: null,
    offerLabel: null,
    offerStart: null,
    offerEnd: null,
    discountPercent: 0,
    bogoBuyQty: 0,
    bogoGetQty: 0,
    comboWithId: null,
    comboPrice: null,
    comboItems: null,
  });
  console.log(`  ${product.id}. ${product.name} -> ${image}`);
}

console.log('Done. Data Connect "product" table is seeded.');
await cleanupTempUser();
process.exit(0);
