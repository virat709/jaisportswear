'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { onIdTokenChanged, signOut } from 'firebase/auth';
import { getProfileByFirebaseUid, createProfile } from '@dataconnect/generated';
import { auth, DEV_PREVIEW, isFirebaseConfigured, OWNER_EMAIL } from '../lib/firebase';
import { dataConnect, isDataConnectConfigured } from '../lib/dataconnect';

const AuthContext = createContext(null);

export function isOwnerEmail(email) {
  return Boolean(OWNER_EMAIL && email && email.trim().toLowerCase() === OWNER_EMAIL);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [claimsRole, setClaimsRole] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const applyPreviewUser = () => {
      // DEV PREVIEW only (see DEV_PREVIEW in lib/firebase.js): fake owner session.
      setUser({ uid: 'dev-preview', email: 'preview@local.dev' });
      setProfile({ email: 'preview@local.dev', role: 'owner' });
      setClaimsRole('owner');
    };

    if (!isFirebaseConfigured || !auth) {
      if (DEV_PREVIEW) applyPreviewUser();
      setLoading(false);
      return undefined;
    }

    // onIdTokenChanged also fires when custom claims change (role promotions),
    // so a promoted manager gains access without re-login after token refresh.
    const unsub = onIdTokenChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        if (DEV_PREVIEW) {
          applyPreviewUser();
        } else {
          setUser(null);
          setProfile(null);
          setClaimsRole(null);
        }
        setLoading(false);
        return;
      }
      setUser(firebaseUser);
      try {
        const tokenResult = await firebaseUser.getIdTokenResult();
        setClaimsRole(tokenResult.claims.role || null);
      } catch (e) {
        setClaimsRole(null);
      }

      if (!isDataConnectConfigured || !dataConnect) {
        setProfile({
          email: firebaseUser.email || '',
          role: isOwnerEmail(firebaseUser.email) ? 'owner' : 'customer',
        });
        setLoading(false);
        return;
      }

      try {
        const { data } = await getProfileByFirebaseUid(dataConnect, {
          firebaseUid: firebaseUser.uid,
        });
        const existing = data?.profiles?.[0] || null;
        if (!existing) {
          const role = isOwnerEmail(firebaseUser.email) ? 'owner' : 'customer';
          await createProfile(dataConnect, {
            id: crypto.randomUUID(),
            firebaseUid: firebaseUser.uid,
            email: firebaseUser.email || '',
            // Phone-only users have no email/displayName — surface their number instead.
            displayName: firebaseUser.displayName || firebaseUser.phoneNumber || null,
            role,
          });
          setProfile({ email: firebaseUser.email || '', role });
        } else {
          setProfile({
            email: existing.email || firebaseUser.email || '',
            role: existing.role || 'customer',
            displayName: existing.displayName || null,
          });
        }
      } catch (err) {
        console.warn('[auth] could not load/create profile:', err);
        setProfile({
          email: firebaseUser.email || '',
          role: isOwnerEmail(firebaseUser.email) ? 'owner' : 'customer',
        });
      } finally {
        setLoading(false);
      }
    });
    return unsub;
  }, []);

  const logout = useCallback(async () => {
    try {
      if (auth) await signOut(auth);
    } catch (err) {
      console.warn('[auth] sign out failed:', err);
    } finally {
      setUser(null);
      setProfile(null);
      setClaimsRole(null);
    }
  }, []);

  const value = useMemo(() => {
    const role = !user
      ? null
      : isOwnerEmail(user.email)
        ? 'owner'
        : claimsRole || profile?.role || 'customer';
    return {
      user,
      profile,
      role,
      loading,
      logout,
      isFirebaseConfigured,
      isPreview: DEV_PREVIEW && user?.uid === 'dev-preview',
    };
  }, [user, profile, claimsRole, loading, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}

export function dashboardPathForRole(role) {
  if (role === 'owner') return '/owner';
  if (role === 'manager') return '/manager';
  return '/account';
}
