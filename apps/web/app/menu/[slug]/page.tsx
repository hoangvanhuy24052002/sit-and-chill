import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { fetchItemBySlug } from '@sitchill/api-client';
import { itemDisplayName, localized } from '@sitchill/core';
import { ItemCustomizer } from '@/components/ItemCustomizer';
import { MenuImage } from '@/components/MenuImage';
import { getT } from '@/lib/i18n/server';
import { publicEnv } from '@/lib/publicEnv';
import { createPublicClient } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ slug: string }> };

async function load(slug: string) {
  if (!/^[a-z0-9-]{1,80}$/.test(slug)) return null;
  return fetchItemBySlug(createPublicClient(), slug, publicEnv.storeId);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = await load((await params).slug);
  return { title: item ? `${item.nameVi} · ${item.nameEn}` : 'Menu' };
}

export default async function ItemPage({ params }: Props) {
  const { locale, t } = await getT();
  const item = await load((await params).slug);
  if (!item) notFound();
  const name = itemDisplayName(item, locale);

  return (
    <div className="space-y-6">
      <Link href="/menu" className="inline-flex min-h-[44px] items-center font-semibold text-stool-blue-600">
        ← {t('menu.title')}
      </Link>
      <div className="grid gap-8 md:grid-cols-[2fr_3fr]">
        <div className="space-y-4">
          <MenuImage src={item.imageUrl} alt="" className="aspect-[4/3] rounded-xl md:aspect-square" priority sizes="(max-width: 768px) 100vw, 400px" />
          <div>
            <h1 className="text-4xl font-extrabold" lang="vi">
              {name.primary}
            </h1>
            <p className="text-xl text-coffee-600">{name.secondary}</p>
          </div>
          <p>{localized(item.description, locale)}</p>
        </div>
        <ItemCustomizer item={item} />
      </div>
    </div>
  );
}
