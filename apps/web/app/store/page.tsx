import type { Metadata } from 'next';
import { OpenBadge } from '@/components/OpenBadge';
import { UberEatsButton } from '@/components/UberEatsButton';
import { getSettings, getStore } from '@/lib/data';
import { getT } from '@/lib/i18n/server';
import { formatTime, zonedTimeToUtc } from '@sitchill/core';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Visit us' };

// Monday-first display order.
const WEEK = [1, 2, 3, 4, 5, 6, 0];

export default async function StorePage() {
  const { locale, t } = await getT();
  const [store, settings] = await Promise.all([getStore(), getSettings()]);
  const query =
    store.latitude !== null && store.longitude !== null
      ? `${store.latitude},${store.longitude}`
      : `${store.addressLine1}, ${store.city}, ${store.province}`;
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  // Render "HH:mm" in the visitor's locale (any date works for wall-clock times).
  const hhmm = (v: string) => {
    const [h = 0, m = 0] = v.split(':').map(Number);
    return formatTime(zonedTimeToUtc(2026, 6, 1, h, m, store.timezone), locale, store.timezone);
  };

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-4xl font-extrabold">{t('store.title')}</h1>
        <OpenBadge store={store} paused={settings.onlineOrderingPaused} locale={locale} t={t} />
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <section className="card space-y-4 p-6" aria-labelledby="address-heading">
          <h2 id="address-heading" className="text-2xl font-bold">
            {t('store.address')}
          </h2>
          <address className="not-italic text-lg">
            {store.name}
            <br />
            {store.addressLine1}
            <br />
            {store.city}, {store.province} {store.postalCode}
          </address>
          <p className="text-sm text-coffee-600">{t('store.addressPlaceholderNote')}</p>
          <a href={mapUrl} target="_blank" rel="noopener noreferrer" className="btn btn-blue">
            {t('store.mapLink')}
            <span className="sr-only"> {t('uber.opensNewTab')}</span>
          </a>
          <h2 className="pt-2 text-2xl font-bold">{t('store.contact')}</h2>
          <p>
            <a className="underline" href={`tel:${store.phone.replace(/[^\d+]/g, '')}`}>
              {store.phone}
            </a>
            <br />
            <a className="underline" href={`mailto:${store.email}`}>
              {store.email}
            </a>
          </p>
          <UberEatsButton url={settings.uberEatsUrl} t={t} />
        </section>
        <section className="card p-6" aria-labelledby="hours-heading">
          <h2 id="hours-heading" className="mb-4 text-2xl font-bold">
            {t('store.hours')}
          </h2>
          <table className="w-full">
            <caption className="sr-only">{t('store.hours')}</caption>
            <tbody>
              {WEEK.map((d) => {
                const h = store.hours.find((x) => x.weekday === d);
                return (
                  <tr key={d} className="border-b border-cream-200 last:border-0">
                    <th scope="row" className="py-2 text-left font-semibold">
                      {t(`store.weekday.${d}` as 'store.weekday.0')}
                    </th>
                    <td className="py-2 text-right">{h ? `${hhmm(h.opens)} – ${hhmm(h.closes)}` : t('store.closedAllDay')}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="mt-4 text-sm text-coffee-600">America/Vancouver (Pacific Time)</p>
        </section>
      </div>
    </div>
  );
}
