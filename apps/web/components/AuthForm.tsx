'use client';

import { useId, useState } from 'react';
import { authErrorKey } from '@sitchill/core';
import { useI18n } from '@/lib/i18n/client';
import { getBrowserClient } from '@/lib/supabase/browser';

export type AuthMode = 'signIn' | 'signUp';

export function AuthForm({ onSignedIn, initialMode = 'signIn' }: { onSignedIn: () => void; initialMode?: AuthMode }) {
  const { t, locale } = useI18n();
  const ids = { email: useId(), password: useId(), name: useId(), marketing: useId() };
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [marketing, setMarketing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ kind: 'error' | 'info'; text: string } | null>(null);
  // True when sign-in failed only because the email link hasn't been clicked yet.
  const [needsConfirm, setNeedsConfirm] = useState(false);
  const redirectTo = () => `${window.location.origin}/auth/callback`;

  const resend = async () => {
    setBusy(true);
    const { error } = await getBrowserClient().auth.resend({ type: 'signup', email, options: { emailRedirectTo: redirectTo() } });
    setBusy(false);
    if (error) setMessage({ kind: 'error', text: t(authErrorKey(error, 'signUp')) });
    else {
      setNeedsConfirm(false);
      setMessage({ kind: 'info', text: t('account.confirmationResent', { email }) });
    }
  };

  const submit = async () => {
    setBusy(true);
    setMessage(null);
    setNeedsConfirm(false);
    const supabase = getBrowserClient();
    if (mode === 'signIn') {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      setBusy(false);
      if (error) {
        const key = authErrorKey(error, 'signIn');
        setNeedsConfirm(key === 'account.emailNotConfirmed');
        setMessage({ kind: 'error', text: t(key) });
      } else onSignedIn();
      return;
    }
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: redirectTo(),
        data: { full_name: fullName, locale, marketing_opt_in: marketing },
      },
    });
    setBusy(false);
    if (error) setMessage({ kind: 'error', text: t(authErrorKey(error, 'signUp')) });
    else if (data.session) onSignedIn();
    else setMessage({ kind: 'info', text: t('account.checkEmail') });
  };

  return (
    <form
      className="card mx-auto max-w-md space-y-4 p-6"
      onSubmit={(e) => {
        e.preventDefault();
        void submit();
      }}
    >
      <h1 className="text-3xl font-extrabold">{mode === 'signIn' ? t('account.signIn') : t('account.signUp')}</h1>
      {mode === 'signUp' && (
        <div>
          <label htmlFor={ids.name} className="label">
            {t('account.fullName')}
          </label>
          <input id={ids.name} className="field" autoComplete="name" required value={fullName} onChange={(e) => setFullName(e.target.value)} />
        </div>
      )}
      <div>
        <label htmlFor={ids.email} className="label">
          {t('account.email')}
        </label>
        <input id={ids.email} type="email" className="field" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <div>
        <label htmlFor={ids.password} className="label">
          {t('account.password')}
        </label>
        <input
          id={ids.password}
          type="password"
          className="field"
          autoComplete={mode === 'signIn' ? 'current-password' : 'new-password'}
          minLength={8}
          required
          aria-describedby={mode === 'signUp' ? `${ids.password}-hint` : undefined}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {mode === 'signUp' && (
          <p id={`${ids.password}-hint`} className="mt-1 text-sm text-muted">
            {t('account.passwordHint')}
          </p>
        )}
      </div>
      {mode === 'signUp' && (
        <div className="flex items-start gap-3">
          <input id={ids.marketing} type="checkbox" className="mt-1 h-5 w-5 accent-primary" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} />
          <label htmlFor={ids.marketing} className="text-sm">
            {t('checkout.marketing')}
          </label>
        </div>
      )}
      {message && (
        <p role={message.kind === 'error' ? 'alert' : 'status'} className={`rounded-md p-3 font-semibold ${message.kind === 'error' ? 'bg-primary-soft text-primary-ink' : 'bg-success-soft text-success-ink'}`}>
          {message.text}
        </p>
      )}
      {needsConfirm && (
        <button type="button" className="btn btn-secondary w-full" disabled={busy} onClick={() => void resend()} data-testid="auth-resend">
          {t('account.resendConfirmation')}
        </button>
      )}
      <button type="submit" className="btn btn-primary w-full" disabled={busy} data-testid="auth-submit">
        {busy ? t('checkout.processing') : mode === 'signIn' ? t('account.signIn') : t('account.signUp')}
      </button>
      <p className="text-center text-sm">
        {mode === 'signIn' ? t('account.noAccount') : t('account.haveAccount')}{' '}
        <button type="button" className="min-h-[44px] font-semibold text-blue-ink underline" onClick={() => setMode(mode === 'signIn' ? 'signUp' : 'signIn')}>
          {mode === 'signIn' ? t('account.signUp') : t('account.signIn')}
        </button>
      </p>
    </form>
  );
}
