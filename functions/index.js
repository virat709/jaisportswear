const { initializeApp } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const { onCall, HttpsError } = require('firebase-functions/v2/https');

initializeApp();

// The single fixed owner account (same value as NEXT_PUBLIC_OWNER_EMAIL in the web app).
const OWNER_EMAIL = (process.env.OWNER_EMAIL || 'jsajaisportswear@gmail.com').toLowerCase();
const VALID_ROLES = ['customer', 'manager', 'owner'];

/**
 * Grant/change a user's role custom claim. Callable only by the owner
 * (verified server-side from the caller's ID token claims / owner email).
 * The client then mirrors the role into the Data Connect Profile row.
 * Target users must sign out/in to receive the new claim in their token.
 */
exports.grantRole = onCall(async (request) => {
  const caller = request.auth;
  if (!caller) {
    throw new HttpsError('unauthenticated', 'You must be signed in.');
  }
  const callerRole = caller.token?.role;
  const callerEmail = (caller.token?.email || '').toLowerCase();
  if (callerRole !== 'owner' && callerEmail !== OWNER_EMAIL) {
    throw new HttpsError('permission-denied', 'Only the owner can grant roles.');
  }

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

  // The owner role itself stays reserved to the single fixed owner account.
  if (role === 'owner' && (target.email || '').toLowerCase() !== OWNER_EMAIL) {
    throw new HttpsError('permission-denied', 'The owner role is reserved for the owner account.');
  }

  await auth.setCustomUserClaims(targetUid, { role });
  return { ok: true, uid: targetUid, email: target.email || null, role };
});
