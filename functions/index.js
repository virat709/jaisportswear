const { initializeApp } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const { onCall, HttpsError } = require('firebase-functions/v2/https');

initializeApp();

// The single fixed owner account (same value as NEXT_PUBLIC_OWNER_EMAIL in the web app).
const OWNER_EMAIL = (process.env.OWNER_EMAIL || 'jsajaisportswear@gmail.com').toLowerCase();
const VALID_ROLES = ['customer', 'manager', 'owner'];

function assertOwner(request) {
  const caller = request.auth;
  if (!caller) {
    throw new HttpsError('unauthenticated', 'You must be signed in.');
  }
  const callerRole = caller.token?.role;
  const callerEmail = (caller.token?.email || '').toLowerCase();
  if (callerRole !== 'owner' && callerEmail !== OWNER_EMAIL) {
    throw new HttpsError('permission-denied', 'Only the owner can grant roles.');
  }
  return caller;
}

function assertRoleForEmail(email, role) {
  if (!VALID_ROLES.includes(role)) {
    throw new HttpsError('invalid-argument', 'role must be customer, manager or owner.');
  }
  // The owner role itself stays reserved to the single fixed owner account.
  if (role === 'owner' && email !== OWNER_EMAIL) {
    throw new HttpsError('permission-denied', 'The owner role is reserved for the owner account.');
  }
}

/**
 * Grant/change a user's role custom claim. Callable only by the owner
 * (verified server-side). The client then mirrors the role into the
 * Data Connect Profile row. Target users must sign out/in to refresh
 * their token and receive the new claim.
 */
exports.grantRole = onCall(async (request) => {
  assertOwner(request);
  const targetUid = request.data?.targetUid;
  const role = request.data?.role;
  if (!targetUid || typeof targetUid !== 'string') {
    throw new HttpsError('invalid-argument', 'targetUid is required.');
  }
  if (!VALID_ROLES.includes(role)) {
    throw new HttpsError('invalid-argument', 'role must be customer, manager or owner.');
  }

  const auth = getAuth();
  let target;
  try {
    target = await auth.getUser(targetUid);
  } catch {
    throw new HttpsError('not-found', 'Target user not found.');
  }

  assertRoleForEmail((target.email || '').toLowerCase(), role);

  await auth.setCustomUserClaims(targetUid, { role });
  return { ok: true, uid: targetUid, email: target.email || null, role };
});

/**
 * Owner-driven account provisioning: type an email + password + role and
 * either create the login (if new) or grant the role (if it already exists
 * with the same email). Owner-only, verified server-side.
 */
exports.provisionUser = onCall(async (request) => {
  assertOwner(request);
  const email = String(request.data?.email || '').trim().toLowerCase();
  const password = String(request.data?.password || '');
  const role = request.data?.role || 'manager';

  if (!email.includes('@') || email.length < 5) {
    throw new HttpsError('invalid-argument', 'A valid email is required.');
  }
  if (password.length < 6) {
    throw new HttpsError('invalid-argument', 'Password must be at least 6 characters.');
  }
  assertRoleForEmail(email, role);

  const auth = getAuth();
  let user;
  let created = false;
  try {
    user = await auth.getUserByEmail(email);
  } catch (err) {
    if (err.code !== 'auth/user-not-found') throw err;
    user = await auth.createUser({ email, password, emailVerified: true });
    created = true;
  }

  await auth.setCustomUserClaims(user.uid, { role });
  return { ok: true, uid: user.uid, email: user.email, role, created };
});
