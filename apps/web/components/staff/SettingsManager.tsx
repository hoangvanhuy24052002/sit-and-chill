'use client';

import { fetchSettings, fetchStore, fetchTaxConfig } from '@sitchill/api-client';
import { type DayHours, type StoreSettings, type TaxConfig } from '@sitchill/core';
import { useEffect, useId, useState } from 'react';
import { useI18n } from '@/lib/i18n/client';
import { publicEnv } from '@/lib/publicEnv';
import { getBrowserClient } from '@/lib/supabase/browser';
import { PhinLoader } from '../PhinLoader';
import { useStaffRole } from './StaffRole';

async function put(url: string, body: unknown): Promise<string | null> {
  const res = await fetch(url, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (res.ok) return null;
  const json = (await res.json().catch(() => null)) as { error?: { message?: string; details?: unknown } } | null;
  return json?.error?.message ?? `Error ${res.status}`;
}

const WEEK = [1, 2, 3, 4, 5, 6, 0];

export function SettingsManager() {
  const { t } = useI18n();
  const role = useStaffRole();
  const isOwner = role === 'owner';
  const ids = { uber: useId(), pauseMsg: useId(), lead: useId(), interval: useId() };
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [hours, setHours] = useState<(DayHours & { closed: boolean })[] | null>(null);
  const [tax, setTax] = useState<TaxConfig | null>(null);
  const [status, setStatus] = useState<Record<string, string>>({});

  useEffect(() => {
    const supabase = getBrowserClient();
    void Promise.all([
      fetchSettings(supabase, publicEnv.storeId),
      fetchStore(supabase, publicEnv.storeId),
      fetchTaxConfig(supabase),
    ]).then(([s, store, tx]) => {
      setSettings(s);
      setTax(tx);
      setHours(
        WEEK.map((weekday) => {
          const h = store.hours.find((x) => x.weekday === weekday);
          return h ? { ...h, closed: false } : { weekday, opens: '08:00', closes: '18:00', closed: true };
        }),
      );
    });
  }, []);

  if (!settings || !hours || !tax) return <PhinLoader label={t('a11y.loading')} />;

  const mark = (k: string, err: string | null) => setStatus((s) => ({ ...s, [k]: err ?? t('common.saved') }));
  const ownerHint = !isOwner ? <p className="text-sm text-coffee-600">{t('staff.ownerOnly')}</p> : null;

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-extrabold">{t('staff.settings')}</h1>

      <form
        className="card space-y-4 p-5"
        onSubmit={async (e) => {
          e.preventDefault();
          mark('settings', await put('/api/staff/settings', settings));
        }}
      >
        <label className="flex min-h-[44px] items-center gap-3 text-lg font-bold">
          <input
            type="checkbox"
            className="h-6 w-6 accent-lacquer-600"
            checked={settings.onlineOrderingPaused}
            onChange={(e) => setSettings({ ...settings, onlineOrderingPaused: e.target.checked })}
          />
          {t('staff.pauseOrdering')}
        </label>
        <div>
          <label htmlFor={ids.pauseMsg} className="label">
            {t('staff.pauseMessage')}
          </label>
          <input id={ids.pauseMsg} className="field" maxLength={200} value={settings.pauseMessage} onChange={(e) => setSettings({ ...settings, pauseMessage: e.target.value })} />
        </div>
        <div>
          <label htmlFor={ids.uber} className="label">
            {t('staff.uberEatsUrl')}
          </label>
          <input
            id={ids.uber}
            type="url"
            inputMode="url"
            placeholder="https://www.ubereats.com/ca/store/…"
            className="field"
            disabled={!isOwner}
            value={settings.uberEatsUrl}
            aria-describedby={`${ids.uber}-help`}
            onChange={(e) => setSettings({ ...settings, uberEatsUrl: e.target.value })}
            data-testid="uber-eats-url"
          />
          <p id={`${ids.uber}-help`} className="mt-1 text-sm text-coffee-600">
            {t('staff.uberEatsHelp')}
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={ids.lead} className="label">
              {t('staff.leadMinutes')}
            </label>
            <input
              id={ids.lead}
              type="number"
              min={0}
              max={120}
              className="field"
              disabled={!isOwner}
              value={settings.pickupLeadMinutes}
              onChange={(e) => setSettings({ ...settings, pickupLeadMinutes: Number(e.target.value) })}
            />
          </div>
          <div>
            <label htmlFor={ids.interval} className="label">
              {t('staff.slotInterval')}
            </label>
            <select
              id={ids.interval}
              className="field"
              disabled={!isOwner}
              value={settings.slotIntervalMinutes}
              onChange={(e) => setSettings({ ...settings, slotIntervalMinutes: Number(e.target.value) })}
            >
              {[5, 10, 15, 20, 30].map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
        </div>
        {ownerHint}
        <button type="submit" className="btn btn-primary" data-testid="save-settings">
          {t('common.save')}
        </button>
        <p role="status" aria-live="polite" className="text-sm">
          {status.settings}
        </p>
      </form>

      <form
        className="card space-y-4 p-5"
        onSubmit={async (e) => {
          e.preventDefault();
          mark(
            'hours',
            await put(
              '/api/staff/hours',
              hours.filter((h) => !h.closed).map(({ weekday, opens, closes }) => ({ weekday, opens, closes })),
            ),
          );
        }}
      >
        <fieldset disabled={!isOwner} className="space-y-2">
          <legend className="mb-2 text-xl font-bold">{t('staff.hours')}</legend>
          {hours.map((h, i) => {
            const update = (patch: Partial<typeof h>) => setHours(hours.map((x, j) => (j === i ? { ...x, ...patch } : x)));
            const day = t(`store.weekday.${h.weekday}` as 'store.weekday.0');
            return (
              <div key={h.weekday} className="flex flex-wrap items-center gap-3">
                <span className="w-28 font-semibold">{day}</span>
                <input type="time" aria-label={`${day} open`} className="field w-36" value={h.opens} disabled={h.closed} onChange={(e) => update({ opens: e.target.value })} />
                <span aria-hidden="true">–</span>
                <input type="time" aria-label={`${day} close`} className="field w-36" value={h.closes} disabled={h.closed} onChange={(e) => update({ closes: e.target.value })} />
                <label className="flex items-center gap-2">
                  <input type="checkbox" className="h-5 w-5" checked={h.closed} onChange={(e) => update({ closed: e.target.checked })} />
                  {t('staff.closedDay')}
                </label>
              </div>
            );
          })}
        </fieldset>
        {ownerHint}
        <button type="submit" className="btn btn-primary" disabled={!isOwner}>
          {t('common.save')}
        </button>
        <p role="status" aria-live="polite" className="text-sm">
          {status.hours}
        </p>
      </form>

      <form
        className="card space-y-4 p-5"
        onSubmit={async (e) => {
          e.preventDefault();
          mark('tax', await put('/api/staff/tax-rates', tax.rates.map((r) => ({ code: r.code, rateBps: r.rateBps }))));
        }}
      >
        <fieldset disabled={!isOwner} className="space-y-3">
          <legend className="mb-2 text-xl font-bold">{t('staff.taxRates')}</legend>
          {tax.rates.map((r, i) => (
            <label key={r.code} className="flex items-center gap-3">
              <span className="w-28 font-semibold">{r.name}</span>
              <input
                type="number"
                step="0.01"
                min={0}
                max={25}
                className="field w-28"
                value={r.rateBps / 100}
                onChange={(e) =>
                  setTax({
                    ...tax,
                    rates: tax.rates.map((x, j) => (j === i ? { ...x, rateBps: Math.round(Number(e.target.value) * 100) } : x)),
                  })
                }
              />
              <span aria-hidden="true">%</span>
            </label>
          ))}
        </fieldset>
        <p className="text-sm text-coffee-600">{t('staff.taxRateHelp')}</p>
        {ownerHint}
        <button type="submit" className="btn btn-primary" disabled={!isOwner}>
          {t('common.save')}
        </button>
        <p role="status" aria-live="polite" className="text-sm">
          {status.tax}
        </p>
      </form>
    </div>
  );
}
