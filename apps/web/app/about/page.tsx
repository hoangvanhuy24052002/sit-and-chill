import type { Metadata } from 'next';
import Link from 'next/link';
import { colors } from '@sitchill/ui';
import { MapleLeaf, PhinCup, Scooter, SkylineDivider, Stool } from '@/components/Illustrations';
import { Lantern } from '@/components/Lantern';
import { OpenBadge } from '@/components/OpenBadge';
import { StoreHours } from '@/components/StoreHours';
import { getSettings, getStore } from '@/lib/data';
import { getT } from '@/lib/i18n/server';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t('nav.about'), description: t('about.intro') };
}

export default async function AboutPage() {
  const { locale, t } = await getT();
  const [store, settings] = await Promise.all([getStore(), getSettings()]);
  // Placeholder facts start with "TODO" in the i18n files until the owner fills them in.
  const founders = /^TODO\b/.test(t('about.founders')) ? '' : t('about.founders');
  const coffeePoints = [
    { key: 'about.coffeeRobusta', icon: '🫘' },
    { key: 'about.coffeePhin', icon: '☕' },
    { key: 'about.coffeeMilk', icon: '🥛' },
    { key: 'about.coffeeSignatures', icon: '✨' },
  ] as const;

  return (
    <div className="space-y-12">
      <section className="bg-tiles relative overflow-hidden rounded-[28px] border-2 border-line px-6 pb-0 pt-8 sm:px-10 sm:pt-12">
        <div aria-hidden="true" className="absolute right-6 top-0 hidden gap-4 sm:flex">
          <Lantern color={colors.maple[600]} />
          <Lantern color={colors.lantern[500]} size={40} />
        </div>
        <div className="relative max-w-2xl space-y-3 pb-6">
          <p className="flex items-center gap-2 font-bold text-primary-ink">
            <MapleLeaf size={22} /> {t('about.eyebrow')}
          </p>
          <h1 className="text-4xl font-extrabold sm:text-5xl">{t('about.title')}</h1>
          <p className="text-xl text-muted">{t('about.intro')}</p>
        </div>
        <SkylineDivider className="-mx-6 w-[calc(100%+3rem)] sm:-mx-10 sm:w-[calc(100%+5rem)]" />
      </section>

      <section
        aria-labelledby="story-heading"
        className="grid items-center gap-6 md:grid-cols-[3fr_2fr]"
      >
        <div className="space-y-4">
          <h2 id="story-heading" className="text-3xl font-extrabold">
            {t('about.storyTitle')}
          </h2>
          <p className="text-lg">{t('about.story1')}</p>
          <p className="text-lg">{t('about.story2')}</p>
          {founders && <p className="text-lg font-semibold">{founders}</p>}
        </div>
        <div aria-hidden="true" className="hidden items-end justify-center gap-3 md:flex">
          <Stool size={80} />
          <PhinCup size={96} />
          <Stool size={66} color="fill-blue" />
        </div>
      </section>

      <section aria-labelledby="coffee-heading" className="space-y-4">
        <h2 id="coffee-heading" className="text-3xl font-extrabold">
          {t('about.coffeeTitle')}
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2">
          {coffeePoints.map((p) => (
            <li key={p.key} className="card flex gap-4 p-5">
              <span
                aria-hidden="true"
                className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-mango-soft text-2xl"
              >
                {p.icon}
              </span>
              <p className="text-lg">{t(p.key)}</p>
            </li>
          ))}
        </ul>
      </section>

      <section
        aria-labelledby="bridge-heading"
        className="relative overflow-hidden rounded-[28px] bg-blue-soft p-6 sm:p-10"
      >
        <Scooter size={120} className="absolute -right-2 bottom-3 hidden opacity-90 sm:block" />
        <h2 id="bridge-heading" className="mb-3 flex items-center gap-2 text-3xl font-extrabold">
          {t('about.bridgeTitle')} <MapleLeaf size={26} />
        </h2>
        <p className="max-w-2xl text-lg">{t('about.bridgeBody')}</p>
      </section>

      <section aria-labelledby="visit-heading" className="grid gap-6 md:grid-cols-2">
        <div className="card space-y-4 p-6">
          <h2 id="visit-heading" className="text-3xl font-extrabold">
            {t('about.visitTitle')}
          </h2>
          <OpenBadge store={store} paused={settings.onlineOrderingPaused} locale={locale} t={t} />
          <address className="not-italic text-lg">
            {store.name}
            <br />
            {store.addressLine1}
            <br />
            {store.city}, {store.province} {store.postalCode}
            <br />
            <a
              className="underline underline-offset-4"
              href={`tel:${store.phone.replace(/[^\d+]/g, '')}`}
            >
              {store.phone}
            </a>
            <br />
            <a className="underline underline-offset-4" href={`mailto:${store.email}`}>
              {store.email}
            </a>
          </address>
          <div className="flex flex-wrap gap-3">
            <Link href="/menu" className="btn btn-primary">
              {t('about.seeMenu')} <span aria-hidden="true">→</span>
            </Link>
            <Link href="/store" className="btn btn-secondary">
              {t('about.allHours')}
            </Link>
          </div>
        </div>
        <div className="card p-6">
          <h3 className="mb-3 text-2xl font-bold">{t('store.hours')}</h3>
          <StoreHours store={store} locale={locale} t={t} />
        </div>
      </section>
    </div>
  );
}
