import type { Metadata } from 'next';
import { AccountView } from '@/components/AccountView';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { ThemeToggle } from '@/components/ThemeToggle';
import { getT } from '@/lib/i18n/server';

export const metadata: Metadata = { title: 'Account' };

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ next?: string; mode?: string }> }) {
  const [{ next, mode }, { t }] = await Promise.all([searchParams, getT()]);
  const safeNext = next && next.startsWith('/') && !next.startsWith('//') ? next : null;
  return (
    <div className="space-y-8">
      <AccountView next={safeNext} mode={mode === 'signup' ? 'signUp' : 'signIn'} />
      <section aria-labelledby="prefs-heading" className="card space-y-4 p-5">
        <h2 id="prefs-heading" className="text-2xl font-extrabold">
          {t('theme.label')} · {t('a11y.language')}
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <ThemeToggle />
          <LanguageSwitcher />
        </div>
      </section>
    </div>
  );
}
