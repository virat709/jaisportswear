'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  GoogleAuthProvider,
  RecaptchaVerifier,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPhoneNumber,
  signInWithPopup,
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../lib/firebase';
import { dashboardPathForRole, useAuth } from '../context/AuthContext';

const ERROR_MESSAGES = {
  'auth/invalid-credential': 'Email or password is incorrect.',
  'auth/user-not-found': 'No account found for this email. Please sign up first.',
  'auth/wrong-password': 'Email or password is incorrect.',
  'auth/email-already-in-use': 'An account with this email already exists. Please sign in.',
  'auth/weak-password': 'Password must be at least 6 characters.',
  'auth/invalid-email': 'Please enter a valid email address.',
  'auth/operation-not-allowed': 'This sign-in method is not enabled yet. Enable it in Firebase Authentication settings.',
  'auth/popup-closed-by-user': 'Sign-in popup was closed before completing.',
  'auth/cancelled-popup-request': 'Sign-in popup was cancelled.',
  'auth/invalid-phone-number': 'Enter a valid phone number, e.g. +919876543210.',
  'auth/code-expired': 'The OTP has expired. Please send a new code.',
  'auth/invalid-verification-code': 'That OTP code is incorrect. Please try again.',
  'auth/too-many-requests': 'Too many attempts. Please wait a while and try again.',
  'auth/quota-exceeded': 'SMS quota for today is used up. Please try again tomorrow or use email sign-in.',
};

function normalizePhoneForAuth(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 10) return `+91${digits}`;
  if (digits.length === 11 && digits.startsWith('0')) return `+91${digits.slice(1)}`;
  if (digits.length >= 11 && digits.length <= 15) return `+${digits}`;
  return null;
}

export default function LoginForm() {
  const { user, role, loading } = useAuth();
  const router = useRouter();
  const [mode, setMode] = useState('signin'); // 'signin' | 'signup'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [phoneBusy, setPhoneBusy] = useState(false);
  const recaptchaRef = useRef(null);
  const confirmationRef = useRef(null);

  const forgotPassword = async () => {
    setError('');
    setInfo('');
    if (!email.trim()) {
      setError('Enter your email address above, then click “Forgot password”.');
      return;
    }
    if (!isFirebaseConfigured || !auth) {
      setError('Firebase is not configured yet (see .env.local).');
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setInfo('If an account exists for this email, a password reset link has been sent.');
    } catch (err) {
      // Generic message either way so account existence is not leaked.
      setInfo('If an account exists for this email, a password reset link has been sent.');
      console.warn('[auth] password reset failed:', err);
    }
  };

  // Already signed in (e.g. followed a stale link): go straight to the right dashboard.
  useEffect(() => {
    if (!loading && user && role) router.replace(dashboardPathForRole(role));
  }, [loading, user, role, router]);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!isFirebaseConfigured || !auth) {
      setError('Firebase is not configured yet (see .env.local).');
      return;
    }
    setBusy(true);
    try {
      if (mode === 'signup') {
        await createUserWithEmailAndPassword(auth, email.trim(), password);
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      }
      // AuthContext picks up the session and the effect above redirects by role.
    } catch (err) {
      setError(ERROR_MESSAGES[err.code] || 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const showProviderError = (err) => {
    setError(ERROR_MESSAGES[err.code] || 'Something went wrong. Please try again.');
  };

  const googleSignIn = async () => {
    setError('');
    setInfo('');
    if (!isFirebaseConfigured || !auth) {
      setError('Firebase is not configured yet (see .env.local).');
      return;
    }
    setBusy(true);
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
      // AuthContext picks up the session and redirects by role.
    } catch (err) {
      showProviderError(err);
    } finally {
      setBusy(false);
    }
  };

  const sendOtp = async () => {
    setError('');
    setInfo('');
    const e164 = normalizePhoneForAuth(phone);
    if (!e164) {
      setError('Enter a valid phone number, e.g. +919876543210.');
      return;
    }
    if (!isFirebaseConfigured || !auth) {
      setError('Firebase is not configured yet (see .env.local).');
      return;
    }
    setPhoneBusy(true);
    try {
      if (!recaptchaRef.current) {
        recaptchaRef.current = new RecaptchaVerifier(auth, 'phone-recaptcha', { size: 'invisible' });
      }
      confirmationRef.current = await signInWithPhoneNumber(auth, e164, recaptchaRef.current);
      setOtpSent(true);
      setInfo(`OTP sent to ${e164}.`);
    } catch (err) {
      showProviderError(err);
      // Allow a fresh attempt with a reset verifier if rendering got stuck.
      try {
        recaptchaRef.current?.clear();
      } catch (e) {
        /* ignore */
      }
      recaptchaRef.current = null;
    } finally {
      setPhoneBusy(false);
    }
  };

  const verifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    if (!confirmationRef.current || !otp.trim()) {
      setError('Enter the OTP sent to your phone.');
      return;
    }
    setPhoneBusy(true);
    try {
      await confirmationRef.current.confirm(otp.trim());
      // AuthContext picks up the session and redirects by role.
    } catch (err) {
      showProviderError(err);
    } finally {
      setPhoneBusy(false);
    }
  };

  if (!isFirebaseConfigured) {
    return (
      <main className="auth-wrap">
        <div className="auth-card">
          <h1>Accounts not set up yet</h1>
          <p>Firebase is not configured. Fill in <code>.env.local</code> and restart the app.</p>
          <Link className="btn btn-primary" href="/">Back to store</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="auth-wrap">
      <div className="auth-card">
        <Link className="auth-back" href="/">← Back to store</Link>
        <h1>{mode === 'signin' ? 'Sign in' : 'Create account'}</h1>
        <p className="auth-sub">
          {mode === 'signin'
            ? 'Customers, manager and owner sign in here. Your dashboard opens automatically by role.'
            : 'New accounts start as customers. The owner can promote an account to manager from the owner dashboard.'}
        </p>

        <form onSubmit={submit} className="auth-form">
          <label htmlFor="login-email">Email</label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
          <label htmlFor="login-password">Password</label>
          <input
            id="login-password"
            type="password"
            autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••"
          />
          {error && <p className="form-error" role="alert">{error}</p>}
          {info && <p className="dash-success" role="status">{info}</p>}
          <button type="submit" className="btn btn-primary auth-submit" disabled={busy || loading}>
            {busy ? 'Please wait…' : mode === 'signin' ? 'Sign in' : 'Create account'}
          </button>
          {mode === 'signin' && (
            <p className="auth-switch">
              <button type="button" onClick={forgotPassword}>Forgot password?</button>
            </p>
          )}
        </form>

        <div className="auth-divider" aria-hidden="true"><span>or continue with</span></div>

        <button
          type="button"
          className="btn auth-google-btn"
          onClick={googleSignIn}
          disabled={busy || loading}
        >
          <span className="google-g" aria-hidden="true">G</span> Continue with Google
        </button>

        <div className="phone-auth">
          <label htmlFor="login-phone">Phone number (WhatsApp)</label>
          <div className="phone-row">
            <input
              id="login-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
            />
            <button type="button" className="btn btn-ghost" onClick={sendOtp} disabled={phoneBusy}>
              {phoneBusy && !otpSent ? 'Sending…' : otpSent ? 'Resend OTP' : 'Send OTP'}
            </button>
          </div>
          <div id="phone-recaptcha" />
          {otpSent && (
            <form onSubmit={verifyOtp} className="phone-row" style={{ marginTop: 10 }}>
              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                required
                aria-label="One-time code from SMS"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="Enter OTP"
              />
              <button type="submit" className="btn btn-primary" disabled={phoneBusy}>
                {phoneBusy ? 'Verifying…' : 'Verify & sign in'}
              </button>
            </form>
          )}
          <p className="dash-hint">
            New to the store? Verifying your phone creates your customer account automatically.
          </p>
        </div>

        <p className="auth-switch">
          {mode === 'signin' ? (
            <>New here? <button type="button" onClick={() => { setMode('signup'); setError(''); }}>Create a customer account</button></>
          ) : (
            <>Already have an account? <button type="button" onClick={() => { setMode('signin'); setError(''); }}>Sign in</button></>
          )}
        </p>
      </div>
    </main>
  );
}
