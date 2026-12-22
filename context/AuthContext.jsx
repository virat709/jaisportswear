'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, onSnapshot, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db, DEV_PREVIEW, isFirebaseConfigured, OWNER_EMAIL } from '../lib/firebase';

const AuthContext = createContext(null);

export function isOwnerEmail(email) {
  return Boolean(OWNER_EMAIL && email && email.trim().toLowerCase() === OWNER_EMAIL);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const applyPreviewUser = () => {
      // DEV PREVIEW only (see DEV_PREVIEW in lib/firebase.js): fake owner session.
      setUser({ uid: 'dev-preview', email: 'preview@local.dev' });
      setProfile({ email: 'preview@local.dev', role: 'owner' });
    };

    if (!isFirebaseConfigured || !auth) {
      if (DEV_PREVIEW) applyPreviewUser();
      setLoading(false);
      return undefined;
    }

    let unsubProfile = () => {};
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      unsubProfile();
      unsubProfile = () => {};
      if (!firebaseUser) {
        if (DEV_PREVIEW) {
          applyPreviewUser();
        } else {
          setUser(null);
          setProfile(null);
        }
        setLoading(false);
        return;
      }
      setUser(firebaseUser);
      // Live profile subscription: owner promotions/demotions apply immediately,
      // without requiring the user to sign out and back in.
      const ref = doc(db, 'users', firebaseUser.uid);
      unsubProfile = onSnapshot(
        ref,
        async (snap) => {
          try {
            if (!snap.exists()) {
              const newProfile = {
                email: firebaseUser.email || '',
                role: isOwnerEmail(firebaseUser.email) ? 'owner' : 'customer',
                createdAt: new Date(),
              };
              await setDoc(ref, newProfile);
              setProfile(newProfile);
            } else {
              const data = snap.data();
              setProfile(data);
              // Keep the fixed owner account's profile in sync with the env-configured owner email.
              if (isOwnerEmail(firebaseUser.email) && data.role !== 'owner') {
                updateDoc(ref, { role: 'owner' }).catch(() => {});
                setProfile({ ...data, role: 'owner' });
              }
            }
          } catch (err) {
            console.warn('[auth] could not load user profile:', err);
            setProfile({
              email: firebaseUser.email || '',
              role: isOwnerEmail(firebaseUser.email) ? 'owner' : 'customer',
            });
          } finally {
            setLoading(false);
          }
        },
        (err) => {
          console.warn('[auth] profile subscription failed:', err);
          setProfile({
            email: firebaseUser.email || '',
            role: isOwnerEmail(firebaseUser.email) ? 'owner' : 'customer',
          });
          setLoading(false);
        }
      );
    });
    return () => {
      unsub();
      unsubProfile();
    };
  }, []);

  const logout = useCallback(async () => {
    if (auth) await signOut(auth);
    setUser(null);
    setProfile(null);
  }, []);

  const value = useMemo(() => {
    const role = !user
      ? null
      : isOwnerEmail(user.email)
        ? 'owner'
        : profile?.role || 'customer';
    return {
      user,
      profile,
      role,
      loading,
      logout,
      isFirebaseConfigured,
      isPreview: DEV_PREVIEW && user?.uid === 'dev-preview',
    };
  }, [user, profile, loading, logout]);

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
