'use client';

import { fetchItemsByIds, fetchMyOrders, fetchMyStaffRole, reorderLines, type OrderSummary } from '@sitchill/api-client';
import { formatCAD, formatDateTime, itemDisplayName, STORE_TIME_ZONE, type OrderStatus } from '@sitchill/core';
import type { User } from '@supabase/supabase-js';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { useCart } from '@/lib/cart/CartProvider';
import { useI18n } from '@/lib/i18n/client';
import { publicEnv } from '@/lib/publicEnv';
import { getBrowserClient } from '@/lib/supabase/browser';
import { AuthForm, type AuthMode } from './AuthForm';
import { PhinLoader } from './PhinLoader';

export function AccountView({ next, mode = 'signIn' }: { next: string | null; mode?: AuthMode }) {
  const { t, locale } = useI18n();
  const router = useRouter();
  const cart = useCart();
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [orders, setOrders] = useState<OrderSummary[] | null>(null);
  const [role, setRole] = useState<'owner' | 'staff' | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const supabase = getBrowserClient();
    const { data } = await supabase.auth.getUser();
    setUser(data.user);
    if (data.user) {
      const [o, r] = await Promise.all([fetchMyOrders(supabase), fetchMyStaffRole(supabase, publicEnv.storeId)]);
      setOrders(o);
      setRole(r);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  if (user === undefined) return <PhinLoader label={t('a11y.loading')} />;

  if (!user) {
    return (
      <AuthForm
        key={mode}
        initialMode={mode}
        onSignedIn={() => {
          router.refresh();
          if (next) router.push(next);
          else void refresh();
        }}
      />
    );
  }

  const reorder = async (order: OrderSummary) => {
    const ids = order.items.map((i) => i.menuItemId).filter((id): id is string => Boolean(id));
    const items = await fetchItemsByIds(getBrowserClient(), ids, publicEnv.storeId);
    const { lines, skipped } = reorderLines(order, items);
    lines.forEach((l) => cart.add(l));
    setNotice(skipped > 0 ? `${t('account.reordered')} ${t('account.reorderSkipped')}` : t('account.reordered'));
    if (lines.length > 0) router.push('/cart');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold">{t('account.title')}</h1>
          <p className="text-muted">{user.email}</p>
        </div>
        <div className="flex gap-2">
          {role && (
            <Link href="/staff" className="btn btn-blue">
              {t('nav.staff')}
            </Link>
          )}
          <button
            type="button"
            className="btn btn-secondary"
            onClick={async () => {
              await getBrowserClient().auth.signOut();
              setUser(null);
              setOrders(null);
              setRole(null);
              router.refresh();
            }}
          >
            {t('account.signOut')}
          </button>
        </div>
      </div>

      <div role="status" aria-live="polite">
        {notice && <p className="rounded-md bg-success-soft p-3 font-semibold text-success-ink">{notice}</p>}
      </div>

      <section aria-labelledby="history-heading" className="space-y-3">
        <h2 id="history-heading" className="text-2xl font-bold">
          {t('account.history')}
        </h2>
        {orders === null ? (
          <PhinLoader label={t('a11y.loading')} size={56} />
        ) : orders.length === 0 ? (
          <p>{t('account.noOrders')}</p>
        ) : (
          <ul className="space-y-3">
            {orders.map((o) => (
              <li key={o.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <p className="font-display text-2xl font-bold">{o.pickupNumber}</p>
                  <p className="text-sm text-muted">
                    {formatDateTime(o.createdAt, locale, STORE_TIME_ZONE)} · {t(`order.status.${o.status as OrderStatus}`)} ·{' '}
                    {formatCAD(o.totalCents, locale)}
                  </p>
                  <p className="text-sm">
                    {o.items.map((i) => `${i.quantity} × ${itemDisplayName(i, locale).primary}`).join(', ')}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Link href={`/order/${o.id}?t=${o.publicToken}`} className="btn btn-secondary">
                    {t('order.receipt')}
                  </Link>
                  <button type="button" className="btn btn-primary" onClick={() => void reorder(o)}>
                    {t('account.reorder')}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
