import AsyncStorage from '@react-native-async-storage/async-storage';
import { createTranslator, DEFAULT_LOCALE, isLocale, type Locale, type Translate } from '@sitchill/core';
import { getLocales } from 'expo-localization';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

const KEY = 'sitchill.locale';

interface I18n {
  locale: Locale;
  t: Translate;
  setLocale: (l: Locale) => void;
}

const Ctx = createContext<I18n | null>(null);

function deviceLocale(): Locale {
  for (const l of getLocales()) if (isLocale(l.languageCode)) return l.languageCode;
  return DEFAULT_LOCALE;
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(deviceLocale);
  useEffect(() => {
    void AsyncStorage.getItem(KEY).then((v) => isLocale(v) && setLocaleState(v));
  }, []);
  const value = useMemo<I18n>(
    () => ({
      locale,
      t: createTranslator(locale),
      setLocale: (l) => {
        setLocaleState(l);
        void AsyncStorage.setItem(KEY, l);
      },
    }),
    [locale],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useI18n(): I18n {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useI18n outside I18nProvider');
  return ctx;
}
