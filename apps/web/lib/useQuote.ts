'use client';

import { ApiRequestError } from '@sitchill/api-client';
import { toLineInputs, type CartLine, type LineError, type QuoteResponse } from '@sitchill/core';
import { useEffect, useState } from 'react';
import { api } from './api/client';

/** Fetches the authoritative server quote whenever the cart changes (debounced). */
export function useQuote(lines: CartLine[], enabled: boolean) {
  const [quote, setQuote] = useState<QuoteResponse | null>(null);
  const [error, setError] = useState<{ code: string; lineIndexes: number[] } | null>(null);
  const [loading, setLoading] = useState(false);
  const key = JSON.stringify(toLineInputs(lines));

  useEffect(() => {
    if (!enabled || lines.length === 0) {
      setQuote(null);
      setError(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    const timer = setTimeout(() => {
      api
        .quote({ lines: toLineInputs(lines) })
        .then((q) => {
          if (cancelled) return;
          setQuote(q);
          setError(null);
        })
        .catch((err: unknown) => {
          if (cancelled) return;
          setQuote(null);
          if (err instanceof ApiRequestError) {
            const details = err.details as { lineErrors?: LineError[] } | undefined;
            setError({ code: err.code, lineIndexes: details?.lineErrors?.map((e) => e.lineIndex) ?? [] });
          } else {
            setError({ code: 'generic', lineIndexes: [] });
          }
        })
        .finally(() => !cancelled && setLoading(false));
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, enabled]);

  return { quote, error, loading };
}

export function errorKey(code: string) {
  const known = [
    'ITEM_NOT_FOUND',
    'ITEM_UNAVAILABLE',
    'ITEM_SOLD_OUT',
    'INVALID_SELECTION',
    'STORE_PAUSED',
    'CLOSED',
    'INVALID_SLOT',
    'VALIDATION',
    'RATE_LIMITED',
  ] as const;
  return (known as readonly string[]).includes(code)
    ? (`errors.${code}` as `errors.${(typeof known)[number]}`)
    : code === 'NETWORK'
      ? 'errors.network'
      : 'errors.generic';
}
