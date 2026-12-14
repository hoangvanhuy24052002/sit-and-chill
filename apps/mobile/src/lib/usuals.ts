import { fetchItemsByIds, fetchMyOrders, reorderLines, type OrderSummary } from '@sitchill/api-client';
import type { CartLine } from '@sitchill/core';
import { env } from './env';
import { supabase } from './supabase';

export type Usual = Omit<CartLine, 'key'>;

/** Most-ordered drinks (same item + options) from recent orders, rebuilt at current prices. Same rule as the web. */
export async function loadUsuals(): Promise<Usual[]> {
  const { data } = await supabase.auth.getUser();
  if (!data.user) return [];
  const orders = await fetchMyOrders(supabase, 20);
  const counts = new Map<string, { count: number; item: OrderSummary['items'][number] }>();
  for (const o of orders) {
    for (const i of o.items) {
      if (!i.menuItemId) continue;
      const sig = `${i.menuItemId}|${i.selections.map((x) => x.choiceId).sort().join(',')}`;
      const prev = counts.get(sig);
      counts.set(sig, { count: (prev?.count ?? 0) + i.quantity, item: i });
    }
  }
  const top = [...counts.values()].sort((a, b) => b.count - a.count).slice(0, 4);
  if (top.length === 0) return [];
  const ids = top.map((u) => u.item.menuItemId).filter((id): id is string => Boolean(id));
  const items = await fetchItemsByIds(supabase, ids, env.storeId);
  return top.flatMap((u) => reorderLines({ items: [{ ...u.item, quantity: 1 }] }, items).lines);
}
