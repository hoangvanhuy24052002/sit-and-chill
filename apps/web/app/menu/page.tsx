import type { Metadata } from 'next';
import { localized } from '@sitchill/core';
import { MenuItemCard } from '@/components/MenuItemCard';
import { OpenBadge } from '@/components/OpenBadge';
import { UberEatsButton } from '@/components/UberEatsButton';
import { getMenu, getSettings, getStore } from '@/lib/data';
import { getT } from '@/lib/i18n/server';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Menu' };

export default async function MenuPage() {
  const { locale, t } = await getT();
  const [menu, settings, store] = await Promise.all([getMenu(), getSettings(), getStore()]);
  const categories = menu.filter((c) => c.items.length > 0);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-4xl font-extrabold">{t('menu.title')}</h1>
          <OpenBadge store={store} paused={settings.onlineOrderingPaused} locale={locale} t={t} />
        </div>
        <UberEatsButton url={settings.uberEatsUrl} t={t} />
      </div>

      {categories.length === 0 ? (
        <p>{t('menu.empty')}</p>
      ) : (
        <>
          <nav aria-label={t('menu.categories')} className="sticky top-0 z-20 -mx-4 sm:top-[4.5rem] bg-cream-50/95 px-4 py-2">
            <ul className="flex gap-2 overflow-x-auto">
              {categories.map((c) => (
                <li key={c.id}>
                  <a
                    href={`#${c.slug}`}
                    className="inline-flex min-h-[44px] items-center whitespace-nowrap rounded-full border-2 border-coffee-800 bg-white px-4 font-semibold hover:bg-cream-100"
                  >
                    {localized(c.name, locale)}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          {categories.map((c) => (
            <section key={c.id} id={c.slug} aria-labelledby={`${c.slug}-heading`} className="scroll-mt-36 space-y-4">
              <h2 id={`${c.slug}-heading`} className="text-3xl font-bold">
                {localized(c.name, locale)}
                {locale !== 'vi' && (
                  <span lang="vi" className="ml-3 text-lg font-semibold text-coffee-500">
                    {c.name.vi}
                  </span>
                )}
              </h2>
              <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {c.items.map((item) => (
                  <MenuItemCard key={item.id} item={item} locale={locale} t={t} />
                ))}
              </ul>
            </section>
          ))}
        </>
      )}
    </div>
  );
}
