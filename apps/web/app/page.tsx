import Link from 'next/link';
import { Lantern } from '@/components/Lantern';
import { LogoMark } from '@/components/Logo';
import { MenuItemCard } from '@/components/MenuItemCard';
import { OpenBadge } from '@/components/OpenBadge';
import { UberEatsButton } from '@/components/UberEatsButton';
import { getMenu, getSettings, getStore } from '@/lib/data';
import { getT } from '@/lib/i18n/server';
import { colors } from '@sitchill/ui';

export const dynamic = 'force-dynamic';

const FEATURED = ['ca-phe-sua-da', 'bac-xiu', 'ca-phe-muoi', 'ca-phe-trung'];

export default async function HomePage() {
  const { locale, t } = await getT();
  const [menu, settings, store] = await Promise.all([getMenu(), getSettings(), getStore()]);
  const items = menu.flatMap((c) => c.items);
  const featured = FEATURED.map((slug) => items.find((i) => i.slug === slug)).filter((i) => i !== undefined);

  return (
    <div className="space-y-14">
      <section className="bg-tiles relative overflow-hidden rounded-xl border-2 border-cream-300 px-6 py-10 sm:px-10 sm:py-14">
        <div aria-hidden="true" className="absolute right-6 top-0 hidden gap-4 sm:flex">
          <Lantern color={colors.lacquer[500]} />
          <Lantern color={colors.lantern[500]} size={40} />
          <Lantern color={colors.stoolBlue[500]} size={36} />
        </div>
        <div className="max-w-xl space-y-5">
          <LogoMark size={72} />
          <h1 className="text-4xl font-extrabold sm:text-5xl">{t('app.tagline')}</h1>
          <p className="text-lg text-coffee-700">{t('app.subtagline')}</p>
          <OpenBadge store={store} paused={settings.onlineOrderingPaused} locale={locale} t={t} />
          <div className="flex flex-wrap gap-3 pt-2">
            <Link href="/menu" className="btn btn-primary text-lg">
              {t('home.orderPickup')}
            </Link>
            <UberEatsButton url={settings.uberEatsUrl} t={t} />
          </div>
        </div>
      </section>

      {featured.length > 0 && (
        <section aria-labelledby="featured-heading" className="space-y-4">
          <div className="flex items-end justify-between">
            <h2 id="featured-heading" className="text-3xl font-bold">
              {t('home.featured')}
            </h2>
            <Link href="/menu" className="font-semibold text-stool-blue-600 underline-offset-4 hover:underline">
              {t('home.viewMenu')} →
            </Link>
          </div>
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((item) => (
              <MenuItemCard key={item.id} item={item} locale={locale} t={t} />
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="how-heading" className="space-y-4">
        <h2 id="how-heading" className="text-3xl font-bold">
          {t('home.howItWorks')}
        </h2>
        <ol className="grid gap-4 sm:grid-cols-3">
          {(['home.step1', 'home.step2', 'home.step3'] as const).map((key, i) => (
            <li key={key} className="card flex gap-4 p-5">
              <span
                aria-hidden="true"
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-stool-red-500 font-display text-xl font-bold text-white"
              >
                {i + 1}
              </span>
              <p>{t(key)}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="story-heading" className="bg-rattan rounded-xl p-6 sm:p-10">
        <h2 id="story-heading" className="mb-3 text-2xl font-bold">
          {t('home.storyTitle')}
        </h2>
        <p className="max-w-2xl text-lg">{t('home.story')}</p>
      </section>
    </div>
  );
}
