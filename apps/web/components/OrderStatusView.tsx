'use client';

import { ApiRequestError, fetchItemsByIds, subscribeToOrderStatus } from '@sitchill/api-client';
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
import { publicEnv } from '@/lib/publicEnv';
import { getBrowserClient } from '@/lib/supabase/browser';
import { Confetti } from './Confetti';
import { ItemName } from './ItemName';
import { Lantern } from './Lantern';
import { Mascot } from './Mascot';
import { ShareDrinkButton } from './ShareDrinkButton';
import { PhinLoader } from './PhinLoader';
import { StatusStepper } from './StatusStepper';
import { TotalsTable } from './TotalsTable';

const FINAL = new Set(['picked_up', 'cancelled']);

export function OrderStatusView({ orderId, token }: { orderId: string; token: string }) {
  const { t, locale } = useI18n();
  const [order, setOrder] = useState<OrderView | null>(null);
  const [notFound, setNotFound] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [shareImage, setShareImage] = useState<string | null>(null);
  const isReady = order?.status === 'ready';
  const firstItemId = order?.items[0]?.menuItemId ?? null;

  // Order ready: a little buzz (where supported) and the drink photo for the share card.
  useEffect(() => {
    if (!isReady) return;
    navigator.vibrate?.([60, 40, 60]);
    if (firstItemId) {
      fetchItemsByIds(getBrowserClient(), [firstItemId], publicEnv.storeId)
        .then((items) => setShareImage(items[0]?.imageUrl ?? null))
        .catch(() => undefined);
    }
  }, [isReady, firstItemId]);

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

  const firstName = order.items[0] ? itemDisplayName(order.items[0], locale) : null;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {ready && <Confetti />}
      <section
        className={`card relative overflow-hidden p-6 text-center sm:p-10 ${ready ? 'ready-pulse bg-mango-soft' : ''}`}
        aria-labelledby="pickup-heading"
      >
        <div aria-hidden="true" className="absolute left-4 top-0">
          <Lantern lit={ready} />
        </div>
        <div aria-hidden="true" className="absolute right-4 top-0">
          <Lantern lit={ready} />
        </div>
        <div className="flex justify-center">
          <Mascot mood={ready ? 'wink' : 'happy'} size={ready ? 120 : 96} />
        </div>
        <p className="neon mt-2 font-display text-2xl font-extrabold text-primary-ink sm:text-3xl" data-testid="order-headline">
          {ready ? t('order.readyFun') : t('order.brewing')} <span aria-hidden="true">{ready ? '🎉' : '☕'}</span>
        </p>
        <p className="mt-1 font-semibold text-success-ink">{t('order.title')}</p>
        <h1 id="pickup-heading" ref={headingRef} tabIndex={-1} className="mt-4 text-lg font-semibold text-muted focus:outline-none">
          {t('order.pickupNumber')}
        </h1>
        <p
          className={`neon font-display text-[length:var(--text-pickup)] font-extrabold leading-none tracking-wider sm:text-[7.5rem] ${ready ? 'text-primary-ink' : 'text-ink'}`}
          data-testid="pickup-number"
        >
          {order.pickupNumber}
        </p>
        <p className="mt-2 text-muted">{t('order.showAtCounter')}</p>
        <p className="mt-1 font-semibold">{pickupText}</p>
        {ready && firstName && order.pickupNumber && (
          <div className="mt-6">
            <ShareDrinkButton
              name={firstName.primary}
              subtitle={firstName.secondary}
              pickupNumber={order.pickupNumber}
              imageUrl={shareImage}
            />
          </div>
        )}
      </section>

      <section className="card space-y-4 p-5" aria-labelledby="status-heading">
        <h2 id="status-heading" className="text-xl font-bold">
          {t('order.statusLabel')}
        </h2>
        <div role="status" aria-live="assertive" data-testid="order-status" data-status={order.status}>
          {ready && (
            <p className="mb-4 rounded-2xl bg-mango p-3 text-center text-lg font-extrabold text-on-mango">
              {t('order.readyBanner')} <span aria-hidden="true">🎉</span>
            </p>
          )}
          {order.status === 'cancelled' ? (
            <p className="rounded-md bg-primary-soft p-3 font-semibold text-primary-ink">{t('order.cancelledBanner')}</p>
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
          <p className="text-sm text-muted">
            {t('order.placedAt', { time: formatTime(order.createdAt, locale, STORE_TIME_ZONE) })}
          </p>
        </div>
        <ul className="divide-y divide-line">
          {order.items.map((item, i) => {
            const name = itemDisplayName(item, locale);
            return (
              <li key={i} className="flex justify-between gap-3 py-2">
                <div className="flex min-w-0 gap-2">
                  <span className="text-lg font-bold">{item.quantity}×</span>
                  <div className="min-w-0">
                  <ItemName name={name} />
                  {item.selections.length > 0 && (
                    <p className="text-sm text-muted">{item.selections.map((s) => s.choiceName[locale]).join(' · ')}</p>
                  )}
                  {item.note && <p className="text-sm italic">“{item.note}”</p>}
                  </div>
                </div>
                <p className="shrink-0 font-bold">{formatCAD(item.lineTotalCents, locale)}</p>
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
        <p className="text-sm text-muted">{t('order.emailSent')}</p>
      </section>

      <div className="text-center">
        <Link href="/menu" className="btn btn-secondary">
          {t('order.orderMore')}
        </Link>
      </div>
    </div>
  );
}
