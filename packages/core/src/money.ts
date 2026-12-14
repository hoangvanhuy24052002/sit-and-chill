import type { Locale } from './types.ts';

const INTL_LOCALE: Record<Locale, string> = { en: 'en-CA', fr: 'fr-CA', vi: 'vi-VN' };

export function intlLocale(locale: Locale): string {
  return INTL_LOCALE[locale];
}

/** Formats integer cents as Canadian dollars for the given UI locale. */
export function formatCAD(cents: number, locale: Locale = 'en'): string {
  return new Intl.NumberFormat(INTL_LOCALE[locale], {
    style: 'currency',
    currency: 'CAD',
    currencyDisplay: locale === 'en' ? 'symbol' : 'narrowSymbol',
  }).format(cents / 100);
}

/**
 * Multiplies integer cents by a rate in basis points and rounds half-up to the cent,
 * using integer arithmetic only (no floating point drift).
 */
export function applyBasisPoints(cents: number, bps: number): number {
  if (!Number.isInteger(cents) || !Number.isInteger(bps)) {
    throw new Error('applyBasisPoints expects integers');
  }
  if (cents < 0 || bps < 0) throw new Error('applyBasisPoints expects non-negative values');
  return Math.floor((cents * bps + 5000) / 10000);
}

/** "5%" / "7%" / "5.5%" label from basis points. */
export function formatRate(bps: number, locale: Locale = 'en'): string {
  return new Intl.NumberFormat(INTL_LOCALE[locale], {
    style: 'percent',
    maximumFractionDigits: 2,
  }).format(bps / 10000);
}
