'use client';

import { categoryDisplayName, filterItems, type MenuCategory } from '@sitchill/core';
import { useMemo, useState } from 'react';
import { useI18n } from '@/lib/i18n/client';
import { Mascot } from './Mascot';
import { MenuItemCard } from './MenuItemCard';

/** Menu: category tabs (All + 5), Vegan / No caffeine filter chips, item grid. */
export function MenuBrowser({ categories, initialCategory }: { categories: MenuCategory[]; initialCategory?: string }) {
  const { t, locale } = useI18n();
  const [active, setActive] = useState<string>(
    categories.some((c) => c.slug === initialCategory) ? (initialCategory as string) : 'all',
  );
  const [vegan, setVegan] = useState(false);
  const [noCaffeine, setNoCaffeine] = useState(false);

  const sections = useMemo(
    () =>
      categories
        .filter((c) => active === 'all' || c.slug === active)
        .map((c) => ({ ...c, items: filterItems(c.items, { vegan, noCaffeine }) }))
        .filter((c) => c.items.length > 0),
    [categories, active, vegan, noCaffeine],
  );

  const tab = (slug: string, label: string) => (
    <li key={slug}>
      <button
        type="button"
        aria-pressed={active === slug}
        onClick={() => setActive(slug)}
        data-testid={`category-tab-${slug}`}
        className={`inline-flex min-h-[48px] items-center whitespace-nowrap rounded-full border-2 px-5 font-bold transition-colors ${
          active === slug
            ? 'border-primary bg-primary text-on-primary shadow-pop'
            : 'border-line bg-surface text-ink hover:border-line-strong'
        }`}
      >
        {label}
      </button>
    </li>
  );

  return (
    <div className="space-y-6">
      <div className="sticky top-0 z-20 -mx-4 space-y-3 bg-canvas/95 px-4 py-3 backdrop-blur sm:top-[4.5rem]">
        <nav aria-label={t('menu.categories')}>
          <ul className="scroller !pb-1">
            {tab('all', t('menu.all'))}
            {categories.map((c) => tab(c.slug, categoryDisplayName(c.name, locale).primary))}
          </ul>
        </nav>
        <fieldset className="flex flex-wrap items-center gap-2">
          <legend className="sr-only">{t('menu.filters')}</legend>
          <label className="chip !min-h-[44px] !py-1">
            <input type="checkbox" checked={vegan} onChange={(e) => setVegan(e.target.checked)} data-testid="filter-vegan" />
            <span aria-hidden="true">🌱</span> {t('menu.filterVegan')}
          </label>
          <label className="chip !min-h-[44px] !py-1">
            <input
              type="checkbox"
              checked={noCaffeine}
              onChange={(e) => setNoCaffeine(e.target.checked)}
              data-testid="filter-no-caffeine"
            />
            <span aria-hidden="true">😴</span> {t('menu.filterNoCaffeine')}
          </label>
        </fieldset>
      </div>

      <div aria-live="polite" className="space-y-10">
        {sections.length === 0 ? (
          <div className="card flex flex-col items-center gap-3 p-8 text-center">
            <Mascot mood="sleepy" size={110} />
            <p className="text-lg font-semibold">{t('menu.noMatches')}</p>
          </div>
        ) : (
          sections.map((c) => {
            const title = categoryDisplayName(c.name, locale);
            return (
              <section key={c.id} id={c.slug} aria-labelledby={`${c.slug}-heading`} className="scroll-mt-44 space-y-4">
                <h2 id={`${c.slug}-heading`} className="flex flex-wrap items-baseline gap-x-3 text-3xl font-extrabold">
                  <span lang={title.primaryLang}>{title.primary}</span>
                  {title.secondary && (
                    <span lang={title.secondaryLang} className="font-sans text-subtitle font-semibold text-muted">
                      {title.secondary}
                    </span>
                  )}
                </h2>
                <ul className="grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 lg:grid-cols-3">
                  {c.items.map((item) => (
                    <MenuItemCard key={item.id} item={item} locale={locale} t={t} />
                  ))}
                </ul>
              </section>
            );
          })
        )}
      </div>
    </div>
  );
}
