import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

export type AppRole = 'ADMIN' | 'PARTICIPANT' | 'EVENT_HEAD';

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  role: AppRole | null;
  loading: boolean;
  roleLoading: boolean;
  authError: string | null;
  refreshRole: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

async function readRole(userId: string): Promise<AppRole | null> {
  const { data, error } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) throw error;
  if (
    data?.role === 'ADMIN' ||
    data?.role === 'PARTICIPANT' ||
    data?.role === 'EVENT_HEAD'
  ) {
    return data.role;
  }
  return null;
}
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [role, setRole] = useState<AppRole | null>(null);
  const [loading, setLoading] = useState(true);
  const [roleLoading, setRoleLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const loadRole = useCallback(async (userId: string) => {
    setRoleLoading(true);
    setAuthError(null);
    try {
      const nextRole = await readRole(userId);
      setRole(nextRole);
      if (!nextRole) {
        setAuthError('Your account has no assigned application role. Please contact the symposium administrator.');
      }
    } catch (error) {
      console.error('[AF2K27] Could not load user role:', error);
      setRole(null);
      setAuthError(error instanceof Error ? error.message : 'Unable to verify your account role.');
    } finally {
      setRoleLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) setAuthError(error.message);
      const nextSession = data.session;
      setSession(nextSession);
      setLoading(false);
      if (nextSession?.user) void loadRole(nextSession.user.id);
      else setRole(null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      setSession(nextSession);
      setAuthError(null);
      if (nextSession?.user) {
        // Defer the query until Supabase has finished its auth-state callback.
        Promise.resolve().then(() => {
          if (active) void loadRole(nextSession.user.id);
        });
      } else {
        setRole(null);
        setRoleLoading(false);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [loadRole]);

  const refreshRole = useCallback(async () => {
    if (session?.user) await loadRole(session.user.id);
  }, [loadRole, session?.user]);

  const signOut = useCallback(async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setSession(null);
    setRole(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session?.user ?? null,
      session,
      role,
      loading,
      roleLoading,
      authError,
      refreshRole,
      signOut,
    }),
    [session, role, loading, roleLoading, authError, refreshRole, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider.');
  return value;
}
