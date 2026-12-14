import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { fetchItemBySlug } from '@sitchill/api-client';
import { itemDisplayName, localized } from '@sitchill/core';
import { Badges } from '@/components/Badges';
import { ItemCustomizer } from '@/components/ItemCustomizer';
import { ItemFacts } from '@/components/ItemFacts';
import { ItemName } from '@/components/ItemName';
import { MenuImage } from '@/components/MenuImage';
import { getLocale, getT } from '@/lib/i18n/server';
import { publicEnv } from '@/lib/publicEnv';
import { createPublicClient } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ slug: string }> };

async function load(slug: string) {
  if (!/^[a-z0-9-]{1,80}$/.test(slug)) return null;
  return fetchItemBySlug(createPublicClient(), slug, publicEnv.storeId);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [item, locale] = await Promise.all([load((await params).slug), getLocale()]);
  if (!item) return { title: 'Menu' };
  const name = itemDisplayName(item, locale);
  return { title: name.secondary ? `${name.primary} · ${name.secondary}` : name.primary };
}

export default async function ItemPage({ params }: Props) {
  const { locale, t } = await getT();
  const item = await load((await params).slug);
  if (!item) notFound();
  const name = itemDisplayName(item, locale);

  return (
    <div className="space-y-6">
      <Link href="/menu" className="inline-flex min-h-[44px] items-center font-bold text-blue-ink">
        <span aria-hidden="true">←&nbsp;</span>
        {t('menu.title')}
      </Link>
      <div className="grid gap-8 md:grid-cols-[2fr_3fr]">
        <div className="space-y-5">
          <div className="relative">
            <MenuImage
              src={item.imageUrl}
              alt=""
              className="aspect-[4/3] rounded-[28px] md:aspect-square"
              priority
              sizes="(max-width: 768px) 100vw, 420px"
            />
            <Badges badges={item.badges} t={t} className="absolute left-4 top-4" />
          </div>
          <ItemName name={name} size="title" as="h1" />
          {localized(item.description, locale) && <p className="text-lg">{localized(item.description, locale)}</p>}
          <div className="card p-5">
            <ItemFacts item={item} t={t} />
            <p className="mt-4 text-sm text-muted">{t('allergen.disclaimer')}</p>
          </div>
        </div>
        <ItemCustomizer item={item} />
      </div>
    </div>
  );
}
