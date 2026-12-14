import { MAX_LINE_QUANTITY, type LineInput } from './pricing.ts';
import type { LocalizedText } from './types.ts';

/** A cart line as stored on the device. Prices here are display-only snapshots. */
export interface CartLine extends LineInput {
  key: string;
  snapshot: {
    slug: string;
    nameVi: string;
    nameEn: string;
    nameFr: string;
    imageUrl: string | null;
    unitPriceCents: number;
    /** Human-readable selections, e.g. "Large · Iced · 50% sweet". */
    selectionSummary: LocalizedText;
  };
}

export function lineKey(input: LineInput): string {
  const selections = [...input.selections]
    .map((s) => `${s.optionId}:${[...s.choiceIds].sort().join(',')}`)
    .sort()
    .join('|');
  return `${input.itemId}#${selections}#${(input.note ?? '').trim()}`;
}

export function addToCart(lines: CartLine[], line: Omit<CartLine, 'key'>): CartLine[] {
  const key = lineKey(line);
  const existing = lines.find((l) => l.key === key);
  if (existing) {
    return lines.map((l) =>
      l.key === key
        ? { ...l, quantity: Math.min(MAX_LINE_QUANTITY, l.quantity + line.quantity) }
        : l,
    );
  }
  return [...lines, { ...line, key, quantity: Math.min(MAX_LINE_QUANTITY, line.quantity) }];
}

export function setQuantity(lines: CartLine[], key: string, quantity: number): CartLine[] {
  if (quantity <= 0) return lines.filter((l) => l.key !== key);
  return lines.map((l) =>
    l.key === key ? { ...l, quantity: Math.min(MAX_LINE_QUANTITY, Math.floor(quantity)) } : l,
  );
}

export function removeLine(lines: CartLine[], key: string): CartLine[] {
  return lines.filter((l) => l.key !== key);
}

export function cartCount(lines: CartLine[]): number {
  return lines.reduce((n, l) => n + l.quantity, 0);
}

/** Display-only estimate; the server quote is authoritative. */
export function cartEstimateCents(lines: CartLine[]): number {
  return lines.reduce((n, l) => n + l.snapshot.unitPriceCents * l.quantity, 0);
}

/** Strips display snapshots before sending a cart to the server. */
export function toLineInputs(lines: CartLine[]): LineInput[] {
  return lines.map(({ itemId, quantity, selections, note }) => ({
    itemId,
    quantity,
    selections,
    ...(note ? { note } : {}),
  }));
}
