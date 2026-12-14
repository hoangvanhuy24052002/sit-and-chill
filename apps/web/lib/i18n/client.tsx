'use client';

import { createTranslator, type Locale, type Translate } from '@sitchill/core';
import { useRouter } from 'next/navigation';
import { createContext, useCallback, useContext, useMemo, useOptimistic, useTransition, type ReactNode } from 'react';

interface LocaleContextValue {
  locale: Locale;
  t: Translate;
  setLocale: (locale: Locale) => void;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  const router = useRouter();
  // Show the new language right away in every client component (header, buttons, menu
  // filters…) while the server re-renders the rest of the page in the background.
  // When the refresh finishes, the real `locale` from the server takes over.
  const [shown, setShown] = useOptimistic(locale);
  const [, startTransition] = useTransition();
  const setLocale = useCallback(
    (next: Locale) => {
      document.cookie = `locale=${next}; path=/; max-age=31536000; samesite=lax`;
      document.documentElement.lang = next;
      startTransition(() => {
        setShown(next);
        router.refresh();
      });
    },
    [router, setShown],
  );
  const value = useMemo(() => ({ locale: shown, t: createTranslator(shown), setLocale }), [shown, setLocale]);
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useI18n(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error('useI18n must be used inside LocaleProvider');
  return ctx;
}
