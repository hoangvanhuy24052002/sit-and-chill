import type { MessageKey } from '@sitchill/core';

const KNOWN = new Set([
  'ITEM_NOT_FOUND', 'ITEM_UNAVAILABLE', 'ITEM_SOLD_OUT', 'INVALID_SELECTION',
  'STORE_PAUSED', 'CLOSED', 'INVALID_SLOT', 'VALIDATION', 'RATE_LIMITED',
]);

export function errorKey(code: string): MessageKey {
  if (KNOWN.has(code)) return `errors.${code}` as MessageKey;
  return code === 'NETWORK' ? 'errors.network' : 'errors.generic';
}
