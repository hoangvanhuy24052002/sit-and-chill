import type { Metadata } from 'next';
import { MenuBrowser } from '@/components/MenuBrowser';
import { OpenBadge } from '@/components/OpenBadge';
import { UberEatsButton } from '@/components/UberEatsButton';
import { getMenu, getSettings, getStore } from '@/lib/data';
import { getT } from '@/lib/i18n/server';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Menu' };

type Props = { searchParams: Promise<{ category?: string }> };

export default async function MenuPage({ searchParams }: Props) {
  const { locale, t } = await getT();
  const [menu, settings, store, params] = await Promise.all([getMenu(), getSettings(), getStore(), searchParams]);
  const categories = menu.filter((c) => c.items.length > 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-4xl font-extrabold sm:text-5xl">{t('menu.title')}</h1>
          <p className="text-lg text-muted">{t('home.sipping')}</p>
          <OpenBadge store={store} paused={settings.onlineOrderingPaused} locale={locale} t={t} />
        </div>
        <UberEatsButton url={settings.uberEatsUrl} t={t} />
      </div>

      {categories.length === 0 ? (
        <p>{t('menu.empty')}</p>
      ) : (
        <MenuBrowser categories={categories} initialCategory={params.category} />
      )}
    </div>
  );
}
