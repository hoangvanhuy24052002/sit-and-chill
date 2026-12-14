'use client';

import { ApiRequestError, subscribeToOrderStatus } from '@sitchill/api-client';
import {
  formatDateTime,
  formatTime,
  itemDisplayName,
  formatCAD,
  STORE_TIME_ZONE,
  type OrderView,
} from '@sitchill/core';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { api } from '@/lib/api/client';
import { useI18n } from '@/lib/i18n/client';
import { getBrowserClient } from '@/lib/supabase/browser';
import { Lantern } from './Lantern';
import { PhinLoader } from './PhinLoader';
import { StatusStepper } from './StatusStepper';
import { TotalsTable } from './TotalsTable';

const FINAL = new Set(['picked_up', 'cancelled']);

export function OrderStatusView({ orderId, token }: { orderId: string; token: string }) {
  const { t, locale } = useI18n();
  const [order, setOrder] = useState<OrderView | null>(null);
  const [notFound, setNotFound] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Initial load + polling fallback (also reconciles Stripe if a webhook is late).
  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;
    const load = async () => {
      try {
        const o = await api.getOrder(orderId, token);
        if (cancelled) return;
        setOrder(o);
        if (!FINAL.has(o.status)) timer = setTimeout(load, o.status === 'pending_payment' ? 2_000 : 15_000);
      } catch (err) {
        if (cancelled) return;
        if (err instanceof ApiRequestError && err.status === 404) setNotFound(true);
        else timer = setTimeout(load, 5_000);
      }
    };
    void load();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [orderId, token]);

  // Live updates via Supabase Realtime broadcast (works for guests).
  useEffect(() => {
    if (!token) return;
    return subscribeToOrderStatus(getBrowserClient(), token, (event) => {
      setOrder((prev) =>
        prev ? { ...prev, status: event.status, pickupNumber: event.pickupNumber ?? prev.pickupNumber } : prev,
      );
    });
  }, [token]);

  useEffect(() => {
    if (order?.pickupNumber) headingRef.current?.focus();
  }, [order?.pickupNumber]);

  if (notFound || !token) {
    return (
      <div className="card space-y-4 p-8 text-center">
        <p className="text-lg">{t('order.notFound')}</p>
        <Link href="/menu" className="btn btn-primary">
          {t('cart.browse')}
        </Link>
      </div>
    );
  }
  if (!order) return <PhinLoader label={t('a11y.loading')} />;

  if (order.status === 'pending_payment') {
    return (
      <div className="card p-10">
        <PhinLoader label={t('order.confirmingPayment')} size={120} />
      </div>
    );
  }

  const ready = order.status === 'ready';
  const pickupText =
    order.pickupType === 'asap' || !order.pickupAt
      ? t('order.asapPickup')
      : t('order.pickupAt', { time: formatDateTime(order.pickupAt, locale, STORE_TIME_ZONE) });

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <section
        className={`card relative overflow-hidden p-6 text-center sm:p-10 ${ready ? 'ready-pulse bg-lantern-100' : ''}`}
        aria-labelledby="pickup-heading"
      >
        <div aria-hidden="true" className="absolute left-4 top-0">
          <Lantern lit={ready} />
        </div>
        <div aria-hidden="true" className="absolute right-4 top-0">
          <Lantern lit={ready} />
        </div>
        <p className="font-semibold text-bamboo-700">{t('order.title')}</p>
        <h1 id="pickup-heading" ref={headingRef} tabIndex={-1} className="mt-4 text-lg font-semibold text-coffee-700">
          {t('order.pickupNumber')}
        </h1>
        <p
          className="font-display text-[length:var(--text-pickup)] font-extrabold leading-none tracking-wider text-coffee-900"
          data-testid="pickup-number"
        >
          {order.pickupNumber}
        </p>
        <p className="mt-2 text-coffee-700">{t('order.showAtCounter')}</p>
        <p className="mt-1 font-semibold">{pickupText}</p>
      </section>

      <section className="card space-y-4 p-5" aria-labelledby="status-heading">
        <h2 id="status-heading" className="text-xl font-bold">
          {t('order.statusLabel')}
        </h2>
        <div role="status" aria-live="assertive" data-testid="order-status" data-status={order.status}>
          {ready && (
            <p className="mb-4 rounded-md bg-lantern-300 p-3 text-center text-lg font-bold text-coffee-900">
              {t('order.readyBanner')}
            </p>
          )}
          {order.status === 'cancelled' ? (
            <p className="rounded-md bg-lacquer-100 p-3 font-semibold text-lacquer-700">{t('order.cancelledBanner')}</p>
          ) : (
            <>
              <span className="sr-only">{t(`order.status.${order.status}`)}</span>
              <StatusStepper status={order.status} />
            </>
          )}
        </div>
      </section>

      <section className="card space-y-4 p-5" aria-labelledby="receipt-heading">
        <div className="flex items-baseline justify-between">
          <h2 id="receipt-heading" className="text-xl font-bold">
            {t('order.receipt')}
          </h2>
          <p className="text-sm text-coffee-600">
            {t('order.placedAt', { time: formatTime(order.createdAt, locale, STORE_TIME_ZONE) })}
          </p>
        </div>
        <ul className="divide-y divide-cream-200">
          {order.items.map((item, i) => {
            const name = itemDisplayName(item, locale);
            return (
              <li key={i} className="flex justify-between gap-3 py-2">
                <div>
                  <p className="font-semibold">
                    {item.quantity} × <span lang="vi">{name.primary}</span>
                  </p>
                  <p className="text-sm text-coffee-600">{name.secondary}</p>
                  {item.selections.length > 0 && (
                    <p className="text-sm text-coffee-700">{item.selections.map((s) => s.choiceName[locale]).join(' · ')}</p>
                  )}
                  {item.note && <p className="text-sm italic">“{item.note}”</p>}
                </div>
                <p>{formatCAD(item.lineTotalCents, locale)}</p>
              </li>
            );
          })}
        </ul>
        <TotalsTable
          totals={{
            subtotalCents: order.subtotalCents,
            taxes: [
              { code: 'GST', name: 'GST', rateBps: order.gstRateBps, amountCents: order.gstCents },
              { code: 'PST', name: 'PST', rateBps: order.pstRateBps, amountCents: order.pstCents },
            ],
            totalCents: order.totalCents,
          }}
          locale={locale}
          t={t}
        />
        <p className="text-sm text-coffee-600">{t('order.emailSent')}</p>
      </section>

      <div className="text-center">
        <Link href="/menu" className="btn btn-secondary">
          {t('order.orderMore')}
        </Link>
      </div>
    </div>
  );
}
