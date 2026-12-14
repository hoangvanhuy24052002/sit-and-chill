import Link from 'next/link';
import { categoryDisplayName, trendingItems } from '@sitchill/core';
import { colors } from '@sitchill/ui';
import { Scooter, Stool } from '@/components/Illustrations';
import { Lantern } from '@/components/Lantern';
import { Mascot } from '@/components/Mascot';
import { MenuItemCard } from '@/components/MenuItemCard';
import { OpenBadge } from '@/components/OpenBadge';
import { UberEatsButton } from '@/components/UberEatsButton';
import { YourUsuals } from '@/components/YourUsuals';
import { getMenu, getSettings, getStore } from '@/lib/data';
import { getT } from '@/lib/i18n/server';

export const dynamic = 'force-dynamic';

const CATEGORY_EMOJI: Record<string, string> = {
  coffee: '☕',
  tea: '🍵',
  'smoothies-juices': '🥭',
  soda: '🫧',
  snacks: '🥖',
};

function greetingKey(timeZone: string) {
  const hour = Number(new Intl.DateTimeFormat('en-CA', { timeZone, hour: 'numeric', hourCycle: 'h23' }).format(new Date()));
  return hour < 12 ? 'home.goodMorning' : hour < 18 ? 'home.goodAfternoon' : 'home.goodEvening';
}

export default async function HomePage() {
  const { locale, t } = await getT();
  const [menu, settings, store] = await Promise.all([getMenu(), getSettings(), getStore()]);
  const trending = trendingItems(menu);
  const categories = menu.filter((c) => c.items.length > 0);

  return (
    <div className="space-y-12">
      <section className="bg-tiles relative overflow-hidden rounded-[28px] border-2 border-line px-6 py-8 sm:px-10 sm:py-12">
        <div aria-hidden="true" className="absolute right-6 top-0 hidden gap-4 md:flex">
          <Lantern color={colors.stoolRed[500]} />
          <Lantern color={colors.lantern[500]} size={40} />
          <Lantern color={colors.electric[500]} size={36} />
        </div>
        <div className="relative grid items-center gap-6 md:grid-cols-[3fr_2fr]">
          <div className="space-y-4">
            <p className="text-lg font-bold text-primary-ink">
              {t(greetingKey(store.timezone))} <span aria-hidden="true">👋</span>
            </p>
            <h1 className="neon text-4xl font-extrabold sm:text-6xl">{t('home.sipping')}</h1>
            <p className="max-w-xl text-lg text-muted">{t('app.subtagline')}</p>
            <OpenBadge store={store} paused={settings.onlineOrderingPaused} locale={locale} t={t} />
            <div className="flex flex-wrap gap-3 pt-1">
              <Link href="/menu" className="btn btn-primary text-lg">
                {t('home.orderPickup')} <span aria-hidden="true">→</span>
              </Link>
              <UberEatsButton url={settings.uberEatsUrl} t={t} />
            </div>
          </div>
          <div aria-hidden="true" className="hidden items-end justify-center gap-2 md:flex">
            <Stool size={70} />
            <Mascot size={150} mood="wink" />
            <Stool size={60} color="fill-blue" />
          </div>
        </div>
      </section>

      <YourUsuals />

      {trending.length > 0 && (
        <section aria-labelledby="trending-heading" className="space-y-3">
          <div className="flex items-end justify-between gap-4">
            <h2 id="trending-heading" className="text-3xl font-extrabold">
              {t('home.trending')} <span aria-hidden="true">🔥</span>
            </h2>
            <Link href="/menu" className="inline-flex min-h-[44px] shrink-0 items-center font-bold text-blue-ink underline-offset-4 hover:underline">
              {t('home.viewMenu')} <span aria-hidden="true">→</span>
            </Link>
          </div>
          <ul className="scroller">
            {trending.map((item, i) => (
              <MenuItemCard key={item.id} item={item} locale={locale} t={t} className="w-[270px] sm:w-[290px]" priority={i < 2} />
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="categories-heading" className="space-y-3">
        <h2 id="categories-heading" className="text-3xl font-extrabold">
          {t('home.browseCategories')}
        </h2>
        <ul className="flex flex-wrap gap-3">
          {categories.map((c) => {
            const name = categoryDisplayName(c.name, locale);
            return (
              <li key={c.id}>
                <Link
                  href={`/menu?category=${c.slug}`}
                  className="chip !min-h-[52px] text-lg"
                  data-testid={`home-category-${c.slug}`}
                >
                  <span aria-hidden="true">{CATEGORY_EMOJI[c.slug] ?? '✨'}</span>
                  <span lang={name.primaryLang}>{name.primary}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="how-heading" className="space-y-4">
        <h2 id="how-heading" className="text-3xl font-extrabold">
          {t('home.howItWorks')}
        </h2>
        <ol className="grid gap-4 sm:grid-cols-3">
          {(['home.step1', 'home.step2', 'home.step3'] as const).map((key, i) => (
            <li key={key} className="card flex gap-4 p-5">
              <span
                aria-hidden="true"
                className={`grid h-12 w-12 shrink-0 -rotate-6 place-items-center rounded-2xl border-2 border-ink font-display text-2xl font-extrabold ${
                  ['bg-primary text-on-primary', 'bg-blue text-on-blue', 'bg-mango text-on-mango'][i]
                }`}
              >
                {i + 1}
              </span>
              <p>{t(key)}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="story-heading" className="bg-rattan relative overflow-hidden rounded-[28px] p-6 sm:p-10">
        <Scooter size={120} className="absolute -right-2 bottom-3 hidden opacity-90 sm:block" />
        <h2 id="story-heading" className="mb-3 text-2xl font-extrabold">
          {t('home.storyTitle')}
        </h2>
        <p className="max-w-2xl text-lg">{t('home.story')}</p>
        <p className="mt-3 font-bold text-primary-ink">
          {t('home.pullUpStool')} <span aria-hidden="true">🪑</span>
        </p>
      </section>
    </div>
  );
}
