import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { signInWithGoogle, signInWithEmail, registerWithEmail } = useAuth();
  const [mode, setMode] = useState('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function run(action) {
    setError('');
    setBusy(true);
    try {
      await action();
    } catch (err) {
      setError(friendly(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="centered">
      <div className="card auth-card">
        <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
          <div className="brand-logo" style={{ width: '48px', height: '48px', fontSize: '1.4rem' }}>
            ⚡
          </div>
          <h1 className="brand">
            Dev<span>Mock</span>
          </h1>
          <p className="muted" style={{ fontSize: '0.9rem' }}>
            Design custom JSON APIs instantly with real-time endpoints for frontend prototyping.
          </p>
        </div>

        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            run(() =>
              mode === 'signin'
                ? signInWithEmail(email, password)
                : registerWithEmail(email, password)
            );
          }}
        >
          <label>
            Email address
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="developer@example.com"
              autoComplete="email"
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
              minLength={6}
              required
            />
          </label>

          {error && (
            <p className="error">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              {error}
            </p>
          )}

          <button className="btn primary" type="submit" disabled={busy} style={{ width: '100%', padding: '12px' }}>
            {busy ? (
              'Processing…'
            ) : mode === 'signin' ? (
              <>Sign in to Dashboard</>
            ) : (
              <>Create Free Account</>
            )}
          </button>
        </form>

        <div className="divider"><span>or continuation</span></div>

        <button className="btn" onClick={() => run(signInWithGoogle)} disabled={busy} style={{ width: '100%', gap: '10px' }}>
          <svg width="18" height="18" viewBox="0 0 24 24">
            <path
              fill="#EA4335"
              d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.5 1 3.7 3.6 1.9 7.3l3.7 2.9C6.5 7.3 9 5 12 5z"
            />
            <path
              fill="#4285F4"
              d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.6h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.9z"
            />
            <path
              fill="#FBBC05"
              d="M5.6 14.8c-.3-.8-.4-1.8-.4-2.8s.1-2 .4-2.8L1.9 6.3C.7 8.7 0 10.3 0 12s.7 3.3 1.9 5.7l3.7-2.9z"
            />
            <path
              fill="#34A853"
              d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3 0-5.5-2.3-6.4-5.2L1.9 16C3.7 19.7 7.5 23 12 23z"
            />
          </svg>
          Continue with Google
        </button>

        <p className="muted small" style={{ textAlign: 'center', marginTop: '4px' }}>
          {mode === 'signin' ? "Don't have an account?" : 'Already registered?'}{' '}
          <button
            className="linkish"
            type="button"
            onClick={() => {
              setMode(mode === 'signin' ? 'register' : 'signin');
              setError('');
            }}
          >
            {mode === 'signin' ? 'Create one' : 'Sign in'}
          </button>
        </p>
      </div>
    </div>
  );
}

/** Turn Firebase's error codes into something a human can act on. */
function friendly(err) {
  const map = {
    'auth/invalid-credential': 'That email and password combination did not match.',
    'auth/invalid-email': 'That email address does not look right.',
    'auth/email-already-in-use': 'An account already exists for that email — try signing in.',
    'auth/weak-password': 'Password needs to be at least 6 characters.',
    'auth/popup-closed-by-user': 'Google sign-in was cancelled.',
    'auth/operation-not-allowed': 'That sign-in method is not enabled in the Firebase console yet.',
  };
  return map[err.code] || err.message || 'Sign-in failed.';
}
