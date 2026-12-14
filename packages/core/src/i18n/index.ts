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

export interface DisplayName {
  /** Main name, in the UI language: shown first, larger and bold. */
  primary: string;
  /** Subtitle: Vietnamese (English in the Vietnamese UI). Shown smaller and muted. */
  secondary: string;
  primaryLang: Locale;
  secondaryLang: Locale;
}

/**
 * The UI language's name is the main name; Vietnamese is the subtitle.
 *   en: "Iced Coffee with Condensed Milk" / "Cà Phê Sữa Đá"
 *   fr: "Café glacé au lait concentré"    / "Cà Phê Sữa Đá"
 *   vi: "Cà Phê Sữa Đá"                   / "Iced Coffee with Condensed Milk"
 * The subtitle is empty when it would repeat the main name (e.g. "Matcha Latte").
 */
export function itemDisplayName(
  item: { nameVi: string; nameEn: string; nameFr: string },
  locale: Locale,
): DisplayName {
  const names: Record<Locale, string> = { en: item.nameEn, fr: item.nameFr || item.nameEn, vi: item.nameVi };
  const secondaryLang: Locale = locale === 'vi' ? 'en' : 'vi';
  const primary = names[locale];
  const secondary = names[secondaryLang];
  return {
    primary,
    secondary: secondary.trim().toLowerCase() === primary.trim().toLowerCase() ? '' : secondary,
    primaryLang: locale,
    secondaryLang,
  };
}

/** Same rule for category titles. */
export function categoryDisplayName(name: LocalizedText, locale: Locale): DisplayName {
  return itemDisplayName({ nameEn: name.en, nameFr: name.fr, nameVi: name.vi }, locale);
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
