'use client';

import { fetchItemsByIds, fetchMyOrders, reorderLines, type OrderSummary } from '@sitchill/api-client';
import { formatCAD, itemDisplayName, type CartLine } from '@sitchill/core';
import { useEffect, useState } from 'react';
import { useCart } from '@/lib/cart/CartProvider';
import { useI18n } from '@/lib/i18n/client';
import { publicEnv } from '@/lib/publicEnv';
import { getBrowserClient } from '@/lib/supabase/browser';
import { ItemName } from './ItemName';
import { MenuImage } from './MenuImage';

type Usual = Omit<CartLine, 'key'>;

/** Most-ordered drinks (same item + options) from the customer's recent orders, at current prices. */
async function loadUsuals(): Promise<Usual[]> {
  const supabase = getBrowserClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return [];
  const orders = await fetchMyOrders(supabase, 20);
  const counts = new Map<string, { count: number; item: OrderSummary['items'][number] }>();
  for (const o of orders) {
    for (const i of o.items) {
      if (!i.menuItemId) continue;
      const sig = `${i.menuItemId}|${i.selections.map((s) => s.choiceId).sort().join(',')}`;
      const prev = counts.get(sig);
      counts.set(sig, { count: (prev?.count ?? 0) + i.quantity, item: i });
    }
  }
  const top = [...counts.values()].sort((a, b) => b.count - a.count).slice(0, 4);
  if (top.length === 0) return [];
  const ids = top.map((u) => u.item.menuItemId).filter((id): id is string => Boolean(id));
  const items = await fetchItemsByIds(supabase, ids, publicEnv.storeId);
  return top.flatMap((u) => reorderLines({ items: [{ ...u.item, quantity: 1 }] }, items).lines);
}

/** "Your usuals": one-tap reorder for signed-in customers. Renders nothing for guests. */
export function YourUsuals() {
  const { t, locale } = useI18n();
  const cart = useCart();
  const [usuals, setUsuals] = useState<Usual[]>([]);
  const [added, setAdded] = useState<string | null>(null);

  useEffect(() => {
    loadUsuals().then(setUsuals, () => setUsuals([]));
  }, []);

  if (usuals.length === 0) return null;
  return (
    <section aria-labelledby="usuals-heading" className="space-y-3">
      <div>
        <h2 id="usuals-heading" className="text-3xl font-extrabold">
          {t('home.usuals')} <span aria-hidden="true">💛</span>
        </h2>
        <p className="text-muted">{t('home.usualsHint')}</p>
      </div>
      <ul className="scroller">
        {usuals.map((u) => {
          const name = itemDisplayName(u.snapshot, locale);
          const key = `${u.itemId}-${u.snapshot.selectionSummary.en}`;
          return (
            <li key={key} className="card flex w-[290px] items-center gap-3 p-3">
              <MenuImage src={u.snapshot.imageUrl} alt="" className="h-20 w-20 shrink-0 rounded-[14px]" sizes="80px" />
              <div className="min-w-0 flex-1 space-y-1">
                <ItemName name={name} />
                <p className="text-sm text-muted">{u.snapshot.selectionSummary[locale]}</p>
                <button
                  type="button"
                  className="btn btn-primary !min-h-[44px] !px-4 text-base"
                  onClick={() => {
                    cart.add(u);
                    setAdded(key);
                    navigator.vibrate?.(12);
                  }}
                >
                  {t('home.orderAgain')} · {formatCAD(u.snapshot.unitPriceCents, locale)}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      <p role="status" aria-live="polite" className="font-semibold text-success-ink">
        {added ? t('home.addedAgain') : ''}
      </p>
    </section>
  );
}
