import type { Metadata } from 'next';
import { OpenBadge } from '@/components/OpenBadge';
import { StoreHours } from '@/components/StoreHours';
import { UberEatsButton } from '@/components/UberEatsButton';
import { getSettings, getStore } from '@/lib/data';
import { getT } from '@/lib/i18n/server';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Visit us' };

export default async function StorePage() {
  const { locale, t } = await getT();
  const [store, settings] = await Promise.all([getStore(), getSettings()]);
  const query =
    store.latitude !== null && store.longitude !== null
      ? `${store.latitude},${store.longitude}`
      : `${store.addressLine1}, ${store.city}, ${store.province}`;
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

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
          <p className="text-sm text-muted">{t('store.addressPlaceholderNote')}</p>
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
          <StoreHours store={store} locale={locale} t={t} />
          <p className="mt-4 text-sm text-muted">America/Vancouver (Pacific Time)</p>
        </section>
      </div>
    </div>
  );
}
