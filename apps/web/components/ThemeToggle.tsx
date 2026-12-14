'use client';

import { useEffect, useState } from 'react';
import { useI18n } from '@/lib/i18n/client';
import { THEME_COOKIE, type ThemeMode } from '@/lib/theme';


function currentTheme(): ThemeMode {
  return document.documentElement.dataset.theme === 'night' ? 'night' : 'light';
}

export function applyTheme(mode: ThemeMode) {
  document.documentElement.dataset.theme = mode;
  document.cookie = `${THEME_COOKIE}=${mode}; path=/; max-age=31536000; samesite=lax`;
}

/** Day / Night Chill switch. `compact` shows just the icon (header). */
export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { t } = useI18n();
  const [mode, setMode] = useState<ThemeMode>('light');
  useEffect(() => setMode(currentTheme()), []);

  const night = mode === 'night';
  const toggle = () => {
    const next: ThemeMode = night ? 'light' : 'night';
    applyTheme(next);
    setMode(next);
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={night}
      aria-label={compact ? t('theme.night') : undefined}
      onClick={toggle}
      data-testid="theme-toggle"
      className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-full border-2 border-line bg-surface px-3 font-semibold ${
        compact ? '' : 'pr-4'
      }`}
    >
      <span aria-hidden="true" className="text-lg leading-none">
        {night ? '🌙' : '☀️'}
      </span>
      {!compact && (
        <span>
          {t('theme.label')}: {night ? t('theme.night') : t('theme.light')}
        </span>
      )}
    </button>
  );
}
