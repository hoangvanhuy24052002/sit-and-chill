import type { CartLine } from './cart.ts';
import { priceLine, type SelectionInput } from './pricing.ts';
import type { LocalizedText, MenuItem } from './types.ts';

/** "Large · Iced · 50%" in each language. */
export function summarizeSelections(item: MenuItem, selections: SelectionInput[]): LocalizedText {
  const parts: LocalizedText[] = [];
  const result = priceLine(item, { itemId: item.id, quantity: 1, selections });
  for (const s of result.line?.selections ?? []) parts.push(s.choiceName);
  return {
    en: parts.map((p) => p.en).join(' · '),
    fr: parts.map((p) => p.fr).join(' · '),
    vi: parts.map((p) => p.vi).join(' · '),
  };
}

/** Default selections for an item (the pre-filled state of the customization form). */
export function defaultSelections(item: MenuItem): SelectionInput[] {
  return item.options.map((o) => ({
    optionId: o.id,
    choiceIds: o.choices.filter((c) => c.isDefault && c.isAvailable).map((c) => c.id),
  }));
}

/**
 * Builds a cart line with a display snapshot. Returns null if the selection is invalid
 * (the server re-validates and re-prices regardless).
 */
export function buildCartLine(
  item: MenuItem,
  selections: SelectionInput[],
  quantity: number,
  note?: string,
): Omit<CartLine, 'key'> | null {
  const trimmed = note?.trim();
  const priced = priceLine(item, {
    itemId: item.id,
    quantity,
    selections,
    ...(trimmed ? { note: trimmed } : {}),
  });
  if (!priced.line) return null;
  return {
    itemId: item.id,
    quantity,
    selections,
    ...(trimmed ? { note: trimmed } : {}),
    snapshot: {
      slug: item.slug,
      nameVi: item.nameVi,
      nameEn: item.nameEn,
      nameFr: item.nameFr,
      imageUrl: item.imageUrl,
      unitPriceCents: priced.line.unitPriceCents,
      selectionSummary: summarizeSelections(item, selections),
    },
  };
}
