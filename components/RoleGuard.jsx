'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { dashboardPathForRole, useAuth } from '../context/AuthContext';
import { isFirebaseConfigured } from '../lib/firebase';

/**
 * Route guard for role dashboards.
 * - Firebase not configured: explains setup is incomplete.
 * - Not signed in: redirects to /login?next=<allowed path>.
 * - Signed in with a different role: redirects to that role's own dashboard.
 */
export default function RoleGuard({ allowedRoles, children }) {
  const { user, role, loading, isPreview } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading || !isFirebaseConfigured) return;
    if (!user) {
      router.replace('/login');
    } else if (role && !allowedRoles.includes(role)) {
      router.replace(dashboardPathForRole(role));
    }
  }, [loading, user, role, allowedRoles, router]);

  if (!isFirebaseConfigured) {
    return (
      <main className="dash-wrap">
        <div className="dash-card">
          <h1>Accounts not set up yet</h1>
          <p>
            Firebase is not configured for this deployment. Fill in <code>.env.local</code>{' '}
            (see <code>.env.local.example</code>), enable Email/Password sign-in in the
            Firebase console, then restart the app.
          </p>
        </div>
      </main>
    );
  }

  if (loading || !user || (role && !allowedRoles.includes(role))) {
    return (
      <main className="dash-wrap">
        <p className="dash-loading">Loading…</p>
      </main>
    );
  }

  return (
    <>
      {isPreview && (
        <p className="dash-success dash-preview-banner" role="status">
          DEV PREVIEW — login bypassed for local checking only. Data writes stay blocked by
          Firestore rules. Remove <code>NEXT_PUBLIC_DEV_PREVIEW</code> from <code>.env.local</code> and
          restart before going live.
        </p>
      )}
      {children}
    </>
  );
}
