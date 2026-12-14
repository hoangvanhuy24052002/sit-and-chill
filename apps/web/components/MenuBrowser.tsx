'use client';

import { categoryDisplayName, filterItems, type MenuCategory } from '@sitchill/core';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useI18n } from '@/lib/i18n/client';
import { Mascot } from './Mascot';
import { MenuItemCard } from './MenuItemCard';

function ListIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 6h16M4 12h16M4 18h10" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Menu: a "Categories" button opens a side panel (All + categories, Vegan / No caffeine
 * filters). While the button is scrolled out of view, a small tab on the left edge of the
 * screen opens the same panel. Below: the item grid.
 */
export function MenuBrowser({ categories, initialCategory }: { categories: MenuCategory[]; initialCategory?: string }) {
  const { t, locale } = useI18n();
  const [active, setActive] = useState<string>(
    categories.some((c) => c.slug === initialCategory) ? (initialCategory as string) : 'all',
  );
  const [vegan, setVegan] = useState(false);
  const [noCaffeine, setNoCaffeine] = useState(false);
  const [showSideTab, setShowSideTab] = useState(false);
  const drawerRef = useRef<HTMLDialogElement>(null);
  const toolbarRef = useRef<HTMLDivElement>(null);

  // Show the left-edge tab only once the Categories button has scrolled off screen.
  useEffect(() => {
    const el = toolbarRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setShowSideTab(entry ? !entry.isIntersecting : false));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const sections = useMemo(
    () =>
      categories
        .filter((c) => active === 'all' || c.slug === active)
        .map((c) => ({ ...c, items: filterItems(c.items, { vegan, noCaffeine }) }))
        .filter((c) => c.items.length > 0),
    [categories, active, vegan, noCaffeine],
  );

  const activeLabel =
    active === 'all'
      ? t('menu.all')
      : categoryDisplayName(categories.find((c) => c.slug === active)?.name ?? { en: '', fr: '', vi: '' }, locale).primary;
  const filterCount = (vegan ? 1 : 0) + (noCaffeine ? 1 : 0);

  const openDrawer = () => drawerRef.current?.showModal();
  const closeDrawer = () => drawerRef.current?.close();
  const choose = (slug: string) => {
    setActive(slug);
    closeDrawer();
    toolbarRef.current?.scrollIntoView({ block: 'start' });
  };

  const categoryButton = (slug: string, label: string, count: number) => (
    <li key={slug}>
      <button
        type="button"
        aria-pressed={active === slug}
        onClick={() => choose(slug)}
        data-testid={`category-tab-${slug}`}
        className={`flex min-h-[48px] w-full items-center justify-between gap-3 rounded-2xl px-4 text-left font-bold transition-colors ${
          active === slug ? 'bg-primary text-on-primary' : 'text-ink hover:bg-surface-alt'
        }`}
      >
        <span>{label}</span>
        <span className={`text-sm font-semibold ${active === slug ? '' : 'text-muted'}`}>{count}</span>
      </button>
    </li>
  );

  return (
    <div className="space-y-6">
      <div ref={toolbarRef} className="scroll-mt-32 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={openDrawer}
          aria-haspopup="dialog"
          className="btn btn-secondary"
          data-testid="categories-button"
        >
          <ListIcon />
          {t('menu.categoriesButton')}
          <span className="font-semibold text-muted">· {activeLabel}</span>
          {filterCount > 0 && (
            <span className="grid h-6 min-w-6 place-items-center rounded-full bg-primary px-1 text-xs font-extrabold text-on-primary">
              {filterCount}
            </span>
          )}
        </button>
      </div>

      {/* Left-edge tab, visible while scrolling through the menu. */}
      {showSideTab && (
        <button
          type="button"
          onClick={openDrawer}
          aria-haspopup="dialog"
          aria-label={`${t('menu.categoriesButton')}: ${activeLabel}`}
          className="fixed left-0 top-1/2 z-20 grid h-14 w-11 -translate-y-1/2 place-items-center rounded-r-2xl border-2 border-l-0 border-line-strong bg-surface text-ink shadow-card"
        >
          <ListIcon />
        </button>
      )}

      {/* Side panel. <dialog> + showModal() keeps keyboard focus inside and closes on Esc. */}
      {/* Clicking the dark backdrop closes it too (mouse/touch only; keyboard users have Esc and the ✕ button). */}
      {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions */}
      <dialog
        ref={drawerRef}
        aria-labelledby="categories-title"
        onClick={(e) => e.target === e.currentTarget && closeDrawer()}
        className="m-0 h-dvh max-h-none w-[min(20rem,88vw)] bg-canvas p-0 text-ink shadow-card backdrop:bg-black/50"
      >
        <div className="flex h-full flex-col gap-5 overflow-y-auto p-4">
          <div className="flex items-center justify-between gap-3">
            <h2 id="categories-title" className="text-2xl font-extrabold">
              {t('menu.categoriesButton')}
            </h2>
            <button
              type="button"
              onClick={closeDrawer}
              aria-label={t('a11y.close')}
              className="grid h-11 w-11 place-items-center rounded-full border-2 border-line text-ink hover:bg-surface-alt"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          <nav aria-label={t('menu.categories')}>
            <ul className="space-y-1">
              {categoryButton('all', t('menu.all'), categories.reduce((n, c) => n + c.items.length, 0))}
              {categories.map((c) => categoryButton(c.slug, categoryDisplayName(c.name, locale).primary, c.items.length))}
            </ul>
          </nav>
          <fieldset className="space-y-2 border-t border-line pt-4">
            <legend className="mb-2 font-bold">{t('menu.filtersTitle')}</legend>
            <div className="flex flex-wrap gap-2">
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
            </div>
          </fieldset>
        </div>
      </dialog>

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
                <ul className="product-grid">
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
