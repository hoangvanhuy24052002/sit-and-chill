'use client';

import { LANGUAGE_NAMES, type Locale } from '@sitchill/core';
import { useI18n } from '@/lib/i18n/client';

/** Short codes shown on the switch (Vietnamese first). Full names go to screen readers. */
const OPTIONS: { locale: Locale; code: string }[] = [
  { locale: 'vi', code: 'VN' },
  { locale: 'en', code: 'EN' },
  { locale: 'fr', code: 'FR' },
];

/** Compact VN | EN | FR segmented switch. */
export function LanguageSwitcher() {
  const { locale, setLocale, t } = useI18n();
  return (
    <div
      role="group"
      aria-label={t('a11y.language')}
      data-testid="language-switcher"
      className="inline-flex items-center rounded-full border-2 border-line bg-surface p-0.5"
    >
      {OPTIONS.map((o) => {
        const active = o.locale === locale;
        return (
          <button
            key={o.locale}
            type="button"
            lang={o.locale}
            aria-pressed={active}
            aria-label={LANGUAGE_NAMES[o.locale]}
            title={LANGUAGE_NAMES[o.locale]}
            onClick={() => !active && setLocale(o.locale)}
            data-testid={`lang-${o.locale}`}
            className={`grid h-10 min-w-11 place-items-center rounded-full px-2 text-sm font-extrabold tracking-wide transition-colors ${
              active ? 'bg-inverse text-on-inverse' : 'text-muted hover:bg-surface-alt hover:text-ink'
            }`}
          >
            {o.code}
          </button>
        );
      })}
    </div>
  );
}
