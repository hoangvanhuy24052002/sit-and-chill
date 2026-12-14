import 'server-only';
import { createTranslator, DEFAULT_LOCALE, isLocale, type Locale } from '@sitchill/core';
import { cookies, headers } from 'next/headers';

export const LOCALE_COOKIE = 'locale';

/** Locale from the cookie set by the language switcher, else the browser's Accept-Language. */
export async function getLocale(): Promise<Locale> {
  const fromCookie = (await cookies()).get(LOCALE_COOKIE)?.value;
  if (isLocale(fromCookie)) return fromCookie;
  const accept = (await headers()).get('accept-language') ?? '';
  for (const part of accept.split(',')) {
    const lang = part.split(';')[0]?.trim().slice(0, 2).toLowerCase();
    if (isLocale(lang)) return lang;
  }
  return DEFAULT_LOCALE;
}

export async function getT() {
  const locale = await getLocale();
  return { locale, t: createTranslator(locale) };
}
