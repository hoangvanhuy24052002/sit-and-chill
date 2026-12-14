import type { CartLine } from './cart.ts';
import { buildCartLine, defaultSelections } from './selectionSummary.ts';
import type { MenuCategory, MenuItem } from './types.ts';

export interface MenuFilters {
  vegan?: boolean;
  noCaffeine?: boolean;
}

/** Applies the menu filter chips (Vegan, No caffeine). */
export function filterItems(items: MenuItem[], filters: MenuFilters): MenuItem[] {
  return items.filter(
    (i) =>
      (!filters.vegan || i.badges.includes('vegan')) &&
      (!filters.noCaffeine || i.caffeine === 'none'),
  );
}

/** "Trending now": best sellers first, then must-try items, in menu order. */
export function trendingItems(menu: MenuCategory[], limit = 8): MenuItem[] {
  const items = menu.flatMap((c) => c.items).filter((i) => i.isVisible && !i.isSoldOut);
  const rank = (i: MenuItem) => (i.badges.includes('best_seller') ? 0 : i.badges.includes('must_try') ? 1 : 2);
  return items
    .filter((i) => rank(i) < 2)
    .sort((a, b) => rank(a) - rank(b) || a.sortOrder - b.sortOrder)
    .slice(0, limit);
}

/** Quick add (2 taps): one of the item with its default options. Null if it needs choices. */
export function quickAddLine(item: MenuItem): Omit<CartLine, 'key'> | null {
  if (!item.isVisible || item.isSoldOut) return null;
  return buildCartLine(item, defaultSelections(item), 1);
}

/** Large price when an item has two sizes (for "$5.75 / $6.75" labels). */
export function sizePrices(item: MenuItem): { regular: number; large: number | null } {
  return { regular: item.priceRegularCents, large: item.priceLargeCents };
}
