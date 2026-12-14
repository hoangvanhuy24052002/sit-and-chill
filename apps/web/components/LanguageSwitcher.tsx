'use client';

import { LANGUAGE_NAMES, LOCALES, isLocale } from '@sitchill/core';
import { useI18n } from '@/lib/i18n/client';

export function LanguageSwitcher() {
  const { locale, setLocale, t } = useI18n();
  return (
    <label className="inline-flex items-center gap-2 text-sm">
      <span className="sr-only">{t('a11y.language')}</span>
      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" className="text-coffee-700">
        <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18" fill="none" stroke="currentColor" strokeWidth="1.5" />
      </svg>
      <select
        value={locale}
        onChange={(e) => isLocale(e.target.value) && setLocale(e.target.value)}
        className="min-h-[44px] rounded-full border-2 border-cream-300 bg-white px-3 font-semibold"
        data-testid="language-switcher"
      >
        {LOCALES.map((l) => (
          <option key={l} value={l} lang={l}>
            {LANGUAGE_NAMES[l]}
          </option>
        ))}
      </select>
    </label>
  );
}
