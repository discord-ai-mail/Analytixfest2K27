import { supabase } from '../lib/supabase';

export async function sendPasswordResetEmail(email: string): Promise<void> {
  const cleanEmail = email.trim().toLowerCase();
  const redirectTo = `${window.location.origin}/?reset=1`;

  const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
    redirectTo,
  });
  if (error) throw error;
}

export async function completePasswordReset(newPassword: string): Promise<void> {
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) throw error;
}

export async function switchAccountCleanly(): Promise<void> {
  await supabase.auth.signOut({ scope: 'local' });
  window.location.reload();
}
