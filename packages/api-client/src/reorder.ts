import { buildCartLine, type CartLine, type MenuItem } from '@sitchill/core';
import type { OrderSummary } from './queries.ts';

/**
 * Rebuilds cart lines from a past order against the CURRENT menu. Items that were
 * removed, hidden, sold out, or whose options changed are skipped (and counted),
 * and current prices apply.
 */
export function reorderLines(
  order: Pick<OrderSummary, 'items'>,
  menuItems: MenuItem[],
): { lines: Omit<CartLine, 'key'>[]; skipped: number } {
  const byId = new Map(menuItems.map((i) => [i.id, i]));
  const lines: Omit<CartLine, 'key'>[] = [];
  let skipped = 0;
  for (const past of order.items) {
    const item = past.menuItemId ? byId.get(past.menuItemId) : undefined;
    if (!item || !item.isVisible || item.isSoldOut) {
      skipped++;
      continue;
    }
    const grouped = new Map<string, string[]>();
    for (const s of past.selections) {
      grouped.set(s.optionId, [...(grouped.get(s.optionId) ?? []), s.choiceId]);
    }
    const selections = [...grouped].map(([optionId, choiceIds]) => ({ optionId, choiceIds }));
    const line = buildCartLine(item, selections, past.quantity, past.note ?? undefined);
    if (line) lines.push(line);
    else skipped++;
  }
  return { lines, skipped };
}
