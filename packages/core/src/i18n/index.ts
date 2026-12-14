import { intlLocale } from '../money.ts';
import type { Locale, LocalizedText } from '../types.ts';
import { en, type MessageKey } from './en.ts';
import { fr } from './fr.ts';
import { vi } from './vi.ts';

export type { MessageKey };
export const messages: Record<Locale, Record<MessageKey, string>> = { en, fr, vi };

export type TranslateVars = Record<string, string | number>;
export type Translate = (key: MessageKey, vars?: TranslateVars) => string;

export function translate(locale: Locale, key: MessageKey, vars?: TranslateVars): string {
  const template = messages[locale][key] ?? en[key];
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in vars ? String(vars[name]) : match,
  );
}

export function createTranslator(locale: Locale): Translate {
  return (key, vars) => translate(locale, key, vars);
}

export function localized(text: LocalizedText, locale: Locale): string {
  return text[locale] || text.en;
}

/**
 * Drink names are shown Vietnamese-first with a translation underneath,
 * e.g. "Cà Phê Sữa Đá" / "Iced Coffee with Condensed Milk".
 */
export function itemDisplayName(
  item: { nameVi: string; nameEn: string; nameFr: string },
  locale: Locale,
): { primary: string; secondary: string } {
  return { primary: item.nameVi, secondary: locale === 'fr' ? item.nameFr : item.nameEn };
}

export function formatTime(date: Date | string, locale: Locale, timeZone: string): string {
  return new Intl.DateTimeFormat(intlLocale(locale), {
    timeZone,
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(date));
}

export function formatDateTime(date: Date | string, locale: Locale, timeZone: string): string {
  return new Intl.DateTimeFormat(intlLocale(locale), {
    timeZone,
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(date));
}

/** Language names shown in the switcher, each in its own language. */
export const LANGUAGE_NAMES: Record<Locale, string> = {
  en: 'English',
  fr: 'Français',
  vi: 'Tiếng Việt',
};
