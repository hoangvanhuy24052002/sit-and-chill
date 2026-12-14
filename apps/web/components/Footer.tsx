import Link from 'next/link';
import type { StoreInfo, Translate } from '@sitchill/core';
import { LogoMark } from './Logo';

export function Footer({ t, store }: { t: Translate; store: StoreInfo | null }) {
  return (
    <footer className="mt-16 bg-inverse text-on-inverse night:border-t night:border-line night:bg-surface night:text-ink">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 sm:grid-cols-3">
        <div className="flex items-start gap-3">
          <LogoMark size={48} />
          <div>
            <p className="font-display text-xl font-bold">Sit&amp;Chill</p>
            <p className="text-sm text-on-inverse night:text-ink">{t('app.tagline')}</p>
          </div>
        </div>
        {store && (
          <address className="not-italic text-sm text-on-inverse night:text-ink">
            {store.addressLine1}
            <br />
            {store.city}, {store.province} {store.postalCode}
            <br />
            {store.phone}
          </address>
        )}
        <ul className="space-y-1">
          <li>
            <Link className="inline-flex min-h-[44px] items-center underline-offset-4 hover:underline" href="/about">
              {t('nav.about')}
            </Link>
          </li>
          <li>
            <Link className="inline-flex min-h-[44px] items-center underline-offset-4 hover:underline" href="/store">
              {t('store.hours')}
            </Link>
          </li>
          <li>
            <Link className="inline-flex min-h-[44px] items-center underline-offset-4 hover:underline" href="/privacy">
              {t('privacy.title')}
            </Link>
          </li>
          <li>
            <Link className="inline-flex min-h-[44px] items-center underline-offset-4 hover:underline" href="/staff">
              {t('nav.staff')}
            </Link>
          </li>
        </ul>
      </div>
      <div aria-hidden="true" className="h-3 bg-[repeating-linear-gradient(90deg,var(--color-maple-600)_0_24px,var(--color-lantern-500)_24px_48px,var(--color-pacific-600)_48px_72px)]" />
    </footer>
  );
}
