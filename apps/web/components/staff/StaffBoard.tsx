'use client';

import { subscribeToStoreOrders } from '@sitchill/api-client';
import {
  BOARD_STATUSES,
  formatTime,
  itemDisplayName,
  NEXT_STATUS,
  PREVIOUS_STATUS,
  STORE_TIME_ZONE,
  type Locale,
  type OrderStatus,
} from '@sitchill/core';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useI18n } from '@/lib/i18n/client';
import { publicEnv } from '@/lib/publicEnv';
import { getBrowserClient } from '@/lib/supabase/browser';
import { Lantern } from '../Lantern';

interface BoardOrder {
  id: string;
  status: OrderStatus;
  pickup_number: string;
  customer_name: string;
  pickup_type: 'asap' | 'scheduled';
  pickup_at: string | null;
  notes: string | null;
  paid_at: string | null;
  order_items: {
    name_vi: string;
    name_en: string;
    name_fr: string;
    quantity: number;
    note: string | null;
    selections: { choiceName: Record<Locale, string> }[];
  }[];
}

const FIELDS =
  'id, status, pickup_number, customer_name, pickup_type, pickup_at, notes, paid_at, order_items (name_vi, name_en, name_fr, quantity, note, selections)';

/** Two-tone chime synthesised with Web Audio (no audio asset needed). */
function chime(ctx: AudioContext) {
  const start = ctx.currentTime;
  [880, 1318.5].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const t0 = start + i * 0.2;
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(0.5, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.6);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + 0.65);
  });
}

export function StaffBoard() {
  const { t, locale } = useI18n();
  const [orders, setOrders] = useState<BoardOrder[]>([]);
  const [connected, setConnected] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const [error, setError] = useState<string | null>(null);
  const audioRef = useRef<AudioContext | null>(null);
  // A ref (not just state) so the realtime callback always sees the latest on/off choice.
  const soundOnRef = useRef(false);
  const knownIds = useRef<Set<string>>(new Set());
  const initialised = useRef(false);

  const notifyNew = useCallback(
    (order: BoardOrder) => {
      setAnnouncement(t('staff.newOrder', { number: order.pickup_number }));
      if (soundOnRef.current && audioRef.current) chime(audioRef.current);
    },
    [t],
  );

  const loadAll = useCallback(async () => {
    const { data, error: err } = await getBrowserClient()
      .from('orders')
      .select(FIELDS)
      .eq('store_id', publicEnv.storeId)
      .in('status', [...BOARD_STATUSES])
      .order('paid_at', { ascending: true });
    if (err) {
      setError(t('errors.generic'));
      return;
    }
    const rows = (data ?? []) as unknown as BoardOrder[];
    if (initialised.current) {
      for (const o of rows) if (o.status === 'received' && !knownIds.current.has(o.id)) notifyNew(o);
    }
    knownIds.current = new Set(rows.map((o) => o.id));
    initialised.current = true;
    setOrders(rows);
    setError(null);
  }, [notifyNew, t]);

  useEffect(() => {
    void loadAll();
    const supabase = getBrowserClient();
    // Realtime is authorised with the staff member's JWT (RLS: staff read store orders).
    const unsubscribe = subscribeToStoreOrders(
      supabase,
      publicEnv.storeId,
      async (row) => {
        const id = String(row.id);
        const status = row.status as OrderStatus;
        if (!(BOARD_STATUSES as readonly string[]).includes(status)) {
          knownIds.current.delete(id);
          setOrders((prev) => prev.filter((o) => o.id !== id));
          return;
        }
        const { data } = await supabase.from('orders').select(FIELDS).eq('id', id).maybeSingle();
        if (!data) return;
        const order = data as unknown as BoardOrder;
        if (order.status === 'received' && !knownIds.current.has(id)) notifyNew(order);
        knownIds.current.add(id);
        setOrders((prev) => {
          const rest = prev.filter((o) => o.id !== id);
          return [...rest, order].sort((a, b) => (a.paid_at ?? '').localeCompare(b.paid_at ?? ''));
        });
      },
      (live) => {
        setConnected(live);
        // Catch up on anything that happened while the connection was down.
        if (live) void loadAll();
      },
    );
    // Safety net if a realtime message is missed.
    const interval = setInterval(() => void loadAll(), 20_000);
    // Tablets and laptops drop the live connection while asleep or in a background tab:
    // refresh as soon as the board is visible again.
    const onVisible = () => {
      if (document.visibilityState === 'visible') void loadAll();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      unsubscribe();
      clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [loadAll, notifyNew]);

  const move = async (order: BoardOrder, status: OrderStatus) => {
    if (status === 'cancelled' && !window.confirm(t('staff.cancelConfirm', { number: order.pickup_number }))) return;
    const previous = orders;
    setOrders((prev) =>
      (BOARD_STATUSES as readonly string[]).includes(status)
        ? prev.map((o) => (o.id === order.id ? { ...o, status } : o))
        : prev.filter((o) => o.id !== order.id),
    );
    const res = await fetch(`/api/staff/orders/${order.id}/status`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) {
      setOrders(previous);
      setError(t('errors.generic'));
    }
  };

  /** On/off switch. Browsers only allow sound after a click, so the audio is created here. */
  const toggleSound = () => {
    const next = !soundOnRef.current;
    soundOnRef.current = next;
    setSoundOn(next);
    if (next) {
      audioRef.current ??= new AudioContext();
      void audioRef.current.resume();
      chime(audioRef.current); // test chime so staff know it works
    }
  };

  const columnStyle: Record<string, string> = {
    received: 'border-blue',
    preparing: 'border-primary',
    ready: 'border-mango',
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-extrabold">{t('staff.board')}</h1>
        <div className="flex items-center gap-3">
          <span className={`inline-flex items-center gap-2 font-semibold ${connected ? 'text-success-ink' : 'text-muted'}`}>
            <span aria-hidden="true" className={`h-3 w-3 rounded-full ${connected ? 'bg-success' : 'bg-line'}`} />
            {connected ? t('staff.live') : t('staff.offline')}
          </span>
          <button type="button" className={`btn ${soundOn ? 'btn-secondary' : 'btn-blue'}`} onClick={toggleSound} aria-pressed={soundOn} data-testid="sound-toggle">
            {soundOn ? `🔔 ${t('staff.soundOn')}` : `🔕 ${t('staff.enableSound')}`}
          </button>
        </div>
      </div>
      <div role="status" aria-live="assertive" className="sr-only">
        {announcement}
      </div>
      {error && (
        <p role="alert" className="rounded-md bg-primary-soft p-3 font-semibold text-primary-ink">
          {error}
        </p>
      )}
      <div className="grid gap-4 md:grid-cols-3">
        {BOARD_STATUSES.map((status) => {
          const list = orders.filter((o) => o.status === status);
          return (
            <section key={status} aria-labelledby={`col-${status}`} className={`rounded-xl border-t-8 bg-surface-alt p-3 ${columnStyle[status]}`}>
              <h2 id={`col-${status}`} className="mb-3 flex items-center justify-between text-2xl font-bold">
                {t(`order.status.${status}`)}
                <span className="rounded-full bg-surface px-3 text-lg">{list.length}</span>
              </h2>
              {list.length === 0 ? (
                <p className="p-4 text-center text-muted">{t('staff.noOrders')}</p>
              ) : (
                <ul className="space-y-3">
                  {list.map((o) => {
                    const next = NEXT_STATUS[o.status];
                    const prev = PREVIOUS_STATUS[o.status];
                    return (
                      <li key={o.id} className={`card space-y-3 p-4 ${o.status === 'ready' ? 'ready-pulse' : ''}`} data-testid={`board-order-${o.pickup_number}`}>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-display text-5xl font-extrabold leading-none">{o.pickup_number}</p>
                            <p className="mt-1 text-lg font-semibold">{o.customer_name}</p>
                          </div>
                          <div className="text-right">
                            {o.status === 'ready' && <Lantern lit size={28} />}
                            <p className="text-lg font-bold">
                              {o.pickup_type === 'asap' || !o.pickup_at ? t('staff.pickupAsap') : formatTime(o.pickup_at, locale, STORE_TIME_ZONE)}
                            </p>
                          </div>
                        </div>
                        <ul className="space-y-1 text-lg">
                          {o.order_items.map((i, idx) => (
                            <li key={idx}>
                              {(() => {
                                const name = itemDisplayName({ nameVi: i.name_vi, nameEn: i.name_en, nameFr: i.name_fr }, locale);
                                return (
                                  <>
                                    <span className="font-bold">{i.quantity}×</span>{' '}
                                    <span lang={name.primaryLang} className="font-bold">{name.primary}</span>
                                    {name.secondary && (
                                      <span lang={name.secondaryLang} className="block text-base text-muted">
                                        {name.secondary}
                                      </span>
                                    )}
                                  </>
                                );
                              })()}
                              {i.selections.length > 0 && (
                                <span className="block text-base text-muted">{i.selections.map((s) => s.choiceName[locale]).join(' · ')}</span>
                              )}
                              {i.note && <span className="block text-base italic">“{i.note}”</span>}
                            </li>
                          ))}
                        </ul>
                        {o.notes && <p className="rounded bg-mango-soft p-2">📝 {o.notes}</p>}
                        <div className="flex flex-wrap gap-2">
                          {next && (
                            <button type="button" className="btn btn-primary flex-1 text-lg" onClick={() => void move(o, next)}>
                              {t(`staff.advance.${o.status as 'received' | 'preparing' | 'ready'}`)}
                            </button>
                          )}
                          {prev && (
                            <button type="button" className="btn btn-secondary" onClick={() => void move(o, prev)}>
                              {t('staff.undo')}
                            </button>
                          )}
                          {(o.status === 'received' || o.status === 'preparing') && (
                            <button type="button" className="btn text-primary-ink underline" onClick={() => void move(o, 'cancelled')}>
                              {t('staff.cancelOrder')}
                            </button>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
