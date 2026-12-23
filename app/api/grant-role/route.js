import { NextResponse } from 'next/server';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

// Server-side role granting fallback for local/self-hosted runs where Cloud
// Functions are not yet deployed (needs the Blaze plan). Verifies the caller's
// Firebase ID token, requires owner (claim or fixed owner email), then sets
// the target user's role custom claim via the Admin SDK.
export const runtime = 'nodejs';

const OWNER_EMAIL = (process.env.NEXT_PUBLIC_OWNER_EMAIL || '').toLowerCase();
const VALID_ROLES = ['customer', 'manager', 'owner'];

function adminAuth() {
  if (!getApps().length) {
    let credJson = null;
    if (process.env.GOOGLE_SERVICE_ACCOUNT_JSON) {
      try {
        credJson = JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_JSON);
      } catch {
        credJson = null;
      }
    }
    if (!credJson) {
      const keyPath = join(process.cwd(), 'serviceAccountKey.json');
      if (existsSync(keyPath)) {
        credJson = JSON.parse(readFileSync(keyPath, 'utf8'));
      }
    }
    if (!credJson) {
      throw new Error(
        'Service account key not found on the server. This fallback works on the local dev machine ' +
          '(serviceAccountKey.json in the project root); deployed hosting needs Cloud Functions instead.'
      );
    }
    initializeApp({ credential: cert(credJson) });
  }
  return getAuth();
}

export async function POST(req) {
  try {
    const authz = req.headers.get('authorization') || '';
    const token = authz.startsWith('Bearer ') ? authz.slice(7) : null;
    if (!token) {
      return NextResponse.json({ error: 'Sign-in required.' }, { status: 401 });
    }

    const admin = adminAuth();
    const decoded = await admin.verifyIdToken(token);
    const isOwner =
      decoded.role === 'owner' ||
      (OWNER_EMAIL && (decoded.email || '').toLowerCase() === OWNER_EMAIL);
    if (!isOwner) {
      return NextResponse.json({ error: 'Only the owner can grant roles.' }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    const role = body.role;
    if (!VALID_ROLES.includes(role)) {
      return NextResponse.json({ error: 'role must be customer, manager or owner.' }, { status: 400 });
    }

    if (body.action === 'grant') {
      const targetUid = body.targetUid;
      if (!targetUid || typeof targetUid !== 'string') {
        return NextResponse.json({ error: 'targetUid is required.' }, { status: 400 });
      }
      const target = await admin.getUser(targetUid);
      if (role === 'owner' && (target.email || '').toLowerCase() !== OWNER_EMAIL) {
        return NextResponse.json({ error: 'The owner role is reserved for the owner account.' }, { status: 403 });
      }
      await admin.setCustomUserClaims(targetUid, { role });
      return NextResponse.json({ ok: true, uid: targetUid, email: target.email || null, role });
    }

    if (body.action === 'provision') {
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');
      if (!email.includes('@') || email.length < 5) {
        return NextResponse.json({ error: 'A valid email is required.' }, { status: 400 });
      }
      if (password.length < 6) {
        return NextResponse.json({ error: 'Password must be at least 6 characters.' }, { status: 400 });
      }
      if (role === 'owner' && email !== OWNER_EMAIL) {
        return NextResponse.json({ error: 'The owner role is reserved for the owner account.' }, { status: 403 });
      }
      let user;
      let created = false;
      try {
        user = await admin.getUserByEmail(email);
      } catch (err) {
        if (err.code !== 'auth/user-not-found') throw err;
        user = await admin.createUser({ email, password, emailVerified: true });
        created = true;
      }
      await admin.setCustomUserClaims(user.uid, { role });
      return NextResponse.json({ ok: true, uid: user.uid, email: user.email, role, created });
    }

    return NextResponse.json({ error: 'Unknown action.' }, { status: 400 });
  } catch (err) {
    console.error('[api/grant-role]', err);
    return NextResponse.json({ error: err.message || 'Request failed.' }, { status: 500 });
  }
}
