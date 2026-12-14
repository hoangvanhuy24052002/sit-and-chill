import type { MessageKey } from './i18n/index.ts';

/** The parts of a Supabase AuthError we look at (kept loose so core doesn't depend on supabase-js). */
export interface AuthErrorLike {
  code?: string | null;
  status?: number | null;
  message?: string | null;
}

/**
 * Turns a Supabase sign-in / sign-up error into a friendly, translated message key.
 * Supabase sends a short `code` like "email_not_confirmed"; we never show its raw English text.
 */
export function authErrorKey(error: AuthErrorLike, mode: 'signIn' | 'signUp'): MessageKey {
  const code = error.code ?? '';
  if (code === 'email_not_confirmed') return 'account.emailNotConfirmed';
  if (code === 'invalid_credentials') return 'account.invalidCredentials';
  if (code === 'user_already_exists' || code === 'email_exists') return 'account.alreadyRegistered';
  if (code === 'weak_password') return 'account.weakPassword';
  if (code.startsWith('over_') || error.status === 429) return 'account.tooManyAttempts';
  // Older servers may send no code: a 400 on sign-in still means wrong email or password.
  if (mode === 'signIn' && error.status === 400) return 'account.invalidCredentials';
  return 'account.authFailed';
}
