import { useEffect, useState, type FormEvent } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../auth/AuthProvider';
import './auth-widget.css';

export type AuthMode = 'signin' | 'signup' | 'forgot' | 'recovery';

interface AuthWidgetProps {
  open: boolean;
  onClose: () => void;
  initialMode?: AuthMode;
  onAuthenticated?: (action: 'signin' | 'signup', email: string) => void;
}

export default function AuthWidget({
  open,
  onClose,
  initialMode = 'signin',
  onAuthenticated,
}: AuthWidgetProps) {
  const { user, role, loading, roleLoading, authError, signOut, refreshRole } = useAuth();
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<'signin' | 'signup' | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setMessage(null);
    setPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setMode(initialMode);
  }, [open, initialMode]);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setMode('recovery');
        setError(null);
        setMessage('Enter your new password to complete recovery.');
      }
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (pendingAction && user && role && !loading && !roleLoading) {
      onAuthenticated?.(pendingAction, user.email ?? '');
      setPendingAction(null);
      onClose();
    }
  }, [pendingAction, user, role, loading, roleLoading, onAuthenticated, onClose]);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setError(null);
    setMessage(null);
    setPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setMessage(null);
    setError(null);

    try {
      if (mode === 'forgot') {
        const cleanEmail = email.trim().toLowerCase();
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
          redirectTo: `${window.location.origin}/?reset=1`,
        });
        if (resetError) throw resetError;
        setMessage('Password reset link sent. Check your inbox (and spam folder).');
        return;
      }

      if (mode === 'recovery') {
        if (newPassword.length < 6) {
          throw new Error('New password must be at least 6 characters.');
        }
        if (newPassword !== confirmPassword) {
          throw new Error('Passwords do not match.');
        }

        const { error: updateError } = await supabase.auth.updateUser({
          password: newPassword,
        });
        if (updateError) throw updateError;

        setNewPassword('');
        setConfirmPassword('');
        setMessage('Password updated. You can now sign in or continue.');
        setMode('signin');
        return;
      }

      if (mode === 'signup') {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: window.location.origin },
        });

        if (signUpError) throw signUpError;

        if (data.session) {
          setMessage('Account created and signed in. Your PARTICIPANT role is being verified.');
          setPendingAction('signup');
        } else {
          setMessage('Account created successfully. Verify your email if required, then sign in.');
          setMode('signin');
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (signInError) throw signInError;

        setMessage('Sign-in successful. Verifying your assigned role...');
        setPendingAction('signin');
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
    setPendingAction(null);
    try {
      await signOut();
      setMessage('You have been signed out.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not sign out.');
    }
  };

  const handleSwitchAccount = async () => {
    setError(null);
    setPendingAction(null);
    setBusy(true);
    try {
      await supabase.auth.signOut({ scope: 'local' });
      try {
        await signOut();
      } catch {
        // Ignore secondary signOut error if local session is already cleared
      }
      setEmail('');
      setPassword('');
      setMode('signin');
      setMessage('Cleared current session. Sign in with another account or register.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not switch account.');
    } finally {
      setBusy(false);
    }
  };

  const headingText =
    mode === 'recovery'
      ? 'RESET PASSWORD'
      : mode === 'forgot'
      ? 'RECOVER ACCESS'
      : user
      ? 'ACCOUNT STATUS'
      : mode === 'signin'
      ? 'IDENTITY VERIFICATION'
      : 'NEW OPERATIVE';

  const submitLabel = busy
    ? 'PLEASE WAIT...'
    : mode === 'forgot'
    ? 'SEND RESET LINK'
    : mode === 'recovery'
    ? 'UPDATE PASSWORD'
    : mode === 'signin'
    ? 'VERIFY & SIGN IN'
    : 'CREATE PARTICIPANT ACCOUNT';

  return (
    <div className="af-auth-root">
      {open && (
        <section className="af-auth-panel" aria-label="Symposium account">
          <div className="af-auth-panel-head">
            <div>
              <p className="af-auth-eyebrow">HAWKINS ACCESS TERMINAL</p>
              <h2>{headingText}</h2>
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

          {user && mode !== 'recovery' ? (
            <div className="af-auth-account">
              <p className="af-auth-email">{user.email}</p>
              <div className="af-auth-role">
                <span>DATABASE ROLE</span>
                <strong>{roleLoading ? 'VERIFYING...' : role ?? 'UNASSIGNED'}</strong>
              </div>
              {authError && <p className="af-auth-error">{authError}</p>}
              {message && <p className="af-auth-success">{message}</p>}
              {role === 'ADMIN' && <p className="af-auth-success">ADMIN ACCESS VERIFIED</p>}
              {role === 'PARTICIPANT' && <p className="af-auth-success">PARTICIPANT ACCOUNT VERIFIED</p>}
              <button
                className="af-auth-secondary"
                type="button"
                onClick={() => void refreshRole()}
                disabled={roleLoading || busy}
              >
                REFRESH ROLE
              </button>
              <button
                className="af-auth-secondary"
                type="button"
                onClick={() => switchMode('recovery')}
                disabled={busy}
              >
                CHANGE / RESET PASSWORD
              </button>
              <button
                className="af-auth-secondary"
                type="button"
                onClick={() => void handleSwitchAccount()}
                disabled={busy}
              >
                SWITCH ACCOUNT
              </button>
              <button
                className="af-auth-submit"
                type="button"
                onClick={() => void handleSignOut()}
                disabled={busy}
              >
                SIGN OUT
              </button>
            </div>
          ) : (
            <>
              {mode !== 'recovery' && (
                <div className="af-auth-tabs">
                  <button
                    type="button"
                    className={mode === 'signin' ? 'active' : ''}
                    onClick={() => switchMode('signin')}
                  >
                    SIGN IN
                  </button>
                  <button
                    type="button"
                    className={mode === 'signup' ? 'active' : ''}
                    onClick={() => switchMode('signup')}
                  >
                    PARTICIPANT SIGN UP
                  </button>
                </div>
              )}

              <form className="af-auth-form" onSubmit={submit}>
                {(mode === 'signin' || mode === 'signup' || mode === 'forgot') && (
                  <label>
                    EMAIL ADDRESS
                    <input
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                    />
                  </label>
                )}

                {(mode === 'signin' || mode === 'signup') && (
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
                )}

                {mode === 'recovery' && (
                  <>
                    <label>
                      NEW PASSWORD
                      <input
                        type="password"
                        autoComplete="new-password"
                        minLength={6}
                        required
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="At least 6 characters"
                      />
                    </label>
                    <label>
                      CONFIRM NEW PASSWORD
                      <input
                        type="password"
                        autoComplete="new-password"
                        minLength={6}
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter new password"
                      />
                    </label>
                  </>
                )}

                {mode === 'signin' && (
                  <button
                    className="af-auth-secondary"
                    type="button"
                    onClick={() => switchMode('forgot')}
                  >
                    FORGOT PASSWORD?
                  </button>
                )}

                {mode === 'forgot' && (
                  <button
                    className="af-auth-secondary"
                    type="button"
                    onClick={() => switchMode('signin')}
                  >
                    BACK TO SIGN IN
                  </button>
                )}

                {mode === 'recovery' && !user && (
                  <button
                    className="af-auth-secondary"
                    type="button"
                    onClick={() => switchMode('signin')}
                  >
                    BACK TO SIGN IN
                  </button>
                )}

                {mode === 'signup' && (
                  <p className="af-auth-hint">
                    New registrations receive the PARTICIPANT role. Admin access cannot be selected here.
                  </p>
                )}
                {message && <p className="af-auth-success">{message}</p>}
                {error && <p className="af-auth-error">{error}</p>}
                {authError && <p className="af-auth-error">{authError}</p>}

                <button className="af-auth-submit" type="submit" disabled={busy}>
                  {submitLabel}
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
