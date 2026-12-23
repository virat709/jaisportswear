/**
 * Bootstrap/assign Firebase Auth custom role claims ({ role: 'owner'|'manager'|'customer' })
 * used by Data Connect @auth(expr: "auth.token.role == ...") checks.
 *
 * Setup once: Firebase console → Project settings → Service accounts →
 * "Generate new private key" → save JSON as serviceAccountKey.json in the
 * project root (git-ignored). Then:
 *   $env:SEED_PASSWORD="..."   (only needed if the user does not exist yet)
 *   node scripts/set-role-claim.mjs jsajaisportswear@gmail.com owner
 *   node scripts/set-role-claim.mjs manager@example.com manager
 * The user must sign out/in (or refresh token) to receive the new claim.
 */
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { initializeApp, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const [email, role = 'owner'] = process.argv.slice(2);
if (!email || !['owner', 'manager', 'customer'].includes(role)) {
  console.error('Usage: node scripts/set-role-claim.mjs <email> <owner|manager|customer>');
  process.exit(1);
}

const keyPath = process.env.GOOGLE_APPLICATION_CREDENTIALS || join(root, 'serviceAccountKey.json');
if (!existsSync(keyPath)) {
  console.error(`Missing service account key at ${keyPath} — download it from Firebase console Project settings → Service accounts.`);
  process.exit(1);
}

initializeApp({ credential: cert(JSON.parse(readFileSync(keyPath, 'utf8'))) });
const auth = getAuth();

let user;
try {
  user = await getAuth().getUserByEmail(email);
} catch {
  if (!process.env.SEED_PASSWORD) {
    console.error(`User ${email} not found and SEED_PASSWORD env var is not set to create it.`);
    process.exit(1);
  }
  user = await auth.createUser({ email, password: process.env.SEED_PASSWORD, emailVerified: true });
  console.log(`Created auth user ${email} (${user.uid})`);
}

await auth.setCustomUserClaims(user.uid, { role });
console.log(`Set role claim "${role}" for ${email} (${user.uid}). Ask the user to sign out and back in.`);
process.exit(0);
