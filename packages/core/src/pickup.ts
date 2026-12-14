/**
 * Pickup numbers look like "A-042". The authoritative generator is the Postgres
 * function `public.next_pickup_number()` (atomic upsert on a per-day counter);
 * this TypeScript mirror documents and tests the same formatting rule.
 *
 * Sequence n (1-based, per store per Pacific business day):
 *   1..999     → A-001 … A-999
 *   1000..1998 → B-001 … B-999   (overflow rolls to the next letter)
 */
export const PICKUP_NUMBERS_PER_LETTER = 999;

export function formatPickupNumber(sequence: number, basePrefix = 'A'): string {
  if (!Number.isInteger(sequence) || sequence < 1) throw new Error('sequence must be >= 1');
  const letterOffset = Math.floor((sequence - 1) / PICKUP_NUMBERS_PER_LETTER);
  const number = ((sequence - 1) % PICKUP_NUMBERS_PER_LETTER) + 1;
  const base = basePrefix.toUpperCase().charCodeAt(0);
  const letter = String.fromCharCode(((base - 65 + letterOffset) % 26) + 65);
  return `${letter}-${String(number).padStart(3, '0')}`;
}

export const PICKUP_NUMBER_PATTERN = /^[A-Z]-\d{3}$/;
