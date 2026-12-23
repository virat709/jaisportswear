'use client';

import { useState } from 'react';
import { EmailAuthProvider, reauthenticateWithCredential, updatePassword } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';

/**
 * Self-service password change (collapsed by default).
 * Re-authenticates with the current password first (Firebase requires a
 * recent login for updatePassword), then sets the new password.
 */
export default function ChangePassword() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);

  if (!user || user.uid === 'dev-preview') return null;

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (next.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }
    if (next !== confirm) {
      setError('New password and confirmation do not match.');
      return;
    }
    setBusy(true);
    try {
      const credential = EmailAuthProvider.credential(user.email, current);
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, next);
      setSuccess('Password updated. Use it next time you sign in.');
      setCurrent('');
      setNext('');
      setConfirm('');
    } catch (err) {
      if (err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        setError('Current password is incorrect.');
      } else if (err.code === 'auth/weak-password') {
        setError('New password is too weak — use at least 6 characters.');
      } else if (err.code === 'auth/requires-recent-login') {
        setError('For security, sign out and sign back in, then try again.');
      } else {
        setError('Could not update your password. Please try again.');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="change-password">
      <button type="button" className="btn btn-ghost" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
        {open ? 'Close password change' : 'Change password'}
      </button>
      {open && auth && (
        <form onSubmit={submit} className="dash-form" style={{ marginTop: 16 }}>
          <div className="dash-field">
            <label htmlFor="cp-current">Current password</label>
            <input
              id="cp-current"
              type="password"
              autoComplete="current-password"
              required
              value={current}
              onChange={(e) => setCurrent(e.target.value)}
            />
          </div>
          <div className="dash-field">
            <label htmlFor="cp-next">New password</label>
            <input
              id="cp-next"
              type="password"
              autoComplete="new-password"
              required
              minLength={6}
              value={next}
              onChange={(e) => setNext(e.target.value)}
            />
          </div>
          <div className="dash-field">
            <label htmlFor="cp-confirm">Confirm new password</label>
            <input
              id="cp-confirm"
              type="password"
              autoComplete="new-password"
              required
              minLength={6}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
          {success && <p className="dash-success" role="status">{success}</p>}
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? 'Updating…' : 'Update password'}
          </button>
        </form>
      )}
    </div>
  );
}
