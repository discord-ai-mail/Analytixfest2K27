import { useEffect, useRef, useState, type FormEvent } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../auth/AuthProvider';
import './auth-widget.css';

interface AuthWidgetProps {
  open: boolean;
  onClose: () => void;
  onAuthenticated?: (action: 'signin' | 'signup', email: string) => void;
}

type AuthMode = 'signin' | 'signup';

export default function AuthWidget({
  open,
  onClose,
  onAuthenticated,
}: AuthWidgetProps) {
  const { user, role, loading, roleLoading, authError, signOut, refreshRole } = useAuth();
  const [mode, setMode] = useState<AuthMode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pendingNavigation, setPendingNavigation] = useState(false);

const [pendingAction, setPendingAction] = useState<'signin' | 'signup' | null>(null);

  useEffect(() => {
    if (pendingAction && user && role && !loading && !roleLoading) {
      onAuthenticated?.(pendingAction, user.email ?? '');
      setPendingAction(null);
      onClose(); // Close the auth modal without navigating away
    }
  }, [pendingAction, user, role, loading, roleLoading, onAuthenticated, onClose]);


 const submit = async (event: FormEvent<HTMLFormElement>) => {
  event.preventDefault();
  setBusy(true);
  setMessage(null);
  setError(null);

  try {
    if (mode === 'signup') {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
      });

      if (signUpError) throw signUpError;

      if (data.session) {
        setMessage('Account created and signed in. Your PARTICIPANT role is being verified.');
        setPendingAction('signup')
      } else {
        setMessage('Account created sucessfully');
      }
    } else {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError) throw signInError;

      setMessage('Sign-in successful. Verifying your assigned role...');
      setPendingAction('signin')
    }

    setPassword('');
  } catch (err) {
    setError(err instanceof Error ? err.message : 'Authentication failed. Please try again.');
  } finally {
    setBusy(false);
  }
};

  const handleSignOut = async () => {
    setError(null);
    try {
      await signOut();
      setMessage('You have been signed out.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not sign out.');
    }
  };

  return (
    <div className="af-auth-root">
      {/* <button
        className="af-auth-launcher"
        type="button"
        onClick={onClose}
        aria-expanded={open}
      >
        <span className="af-auth-dot" />
        {loading ? 'CONNECTING' : user ? 'ACCOUNT' : 'LOGIN / REGISTER'}
      </button> */}

      {open && (
        <section className="af-auth-panel" aria-label="Symposium account">
          <div className="af-auth-panel-head">
            <div>
              <p className="af-auth-eyebrow">HAWKINS ACCESS TERMINAL</p>
              <h2>{user ? 'ACCOUNT STATUS' : mode === 'signin' ? 'IDENTITY VERIFICATION' : 'NEW OPERATIVE'}</h2>
            </div>
            <button
  className="af-auth-close"
  type="button"
  onClick={onClose}
  aria-label="Close"
>
  ×
</button>
          </div>

          {user ? (
            <div className="af-auth-account">
              <p className="af-auth-email">{user.email}</p>
              <div className="af-auth-role">
                <span>DATABASE ROLE</span>
                <strong>{roleLoading ? 'VERIFYING...' : role ?? 'UNASSIGNED'}</strong>
              </div>
              {authError && <p className="af-auth-error">{authError}</p>}
              {role === 'ADMIN' && <p className="af-auth-success">ADMIN ACCESS VERIFIED</p>}
              {role === 'PARTICIPANT' && <p className="af-auth-success">PARTICIPANT ACCOUNT VERIFIED</p>}
              <button className="af-auth-secondary" type="button" onClick={() => void refreshRole()} disabled={roleLoading}>
                REFRESH ROLE
              </button>
              <button className="af-auth-submit" type="button" onClick={() => void handleSignOut()}>
                SIGN OUT
              </button>
            </div>
          ) : (
            <>
              <div className="af-auth-tabs">
                <button type="button" className={mode === 'signin' ? 'active' : ''} onClick={() => { setMode('signin'); setError(null); setMessage(null); }}>SIGN IN</button>
                <button type="button" className={mode === 'signup' ? 'active' : ''} onClick={() => { setMode('signup'); setError(null); setMessage(null); }}>PARTICIPANT SIGN UP</button>
              </div>
              <form className="af-auth-form" onSubmit={submit}>
                <label>
                  EMAIL ADDRESS
                  <input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" />
                </label>
                <label>
                  PASSWORD
                  <input
                    type="password"
                    autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                    minLength={6}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                  />
                </label>
                {mode === 'signup' && <p className="af-auth-hint">New registrations receive the PARTICIPANT role. Admin access cannot be selected here.</p>}
                {message && <p className="af-auth-success">{message}</p>}
                {error && <p className="af-auth-error">{error}</p>}
                {authError && <p className="af-auth-error">{authError}</p>}
                <button className="af-auth-submit" type="submit" disabled={busy}>
                  {busy ? 'PLEASE WAIT...' : mode === 'signin' ? 'VERIFY & SIGN IN' : 'CREATE PARTICIPANT ACCOUNT'}
                </button>
              </form>
            </>
          )}
          <p className="af-auth-foot">ANALYTIXFEST AUTHENTICATION</p>
        </section>
      )}
    </div>
  );
}
