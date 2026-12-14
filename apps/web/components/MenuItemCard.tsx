import Link from 'next/link';
import { formatCAD, itemDisplayName, startingPrice, type Locale, type MenuItem, type Translate } from '@sitchill/core';
import { MenuImage } from './MenuImage';

export function MenuItemCard({ item, locale, t }: { item: MenuItem; locale: Locale; t: Translate }) {
  const name = itemDisplayName(item, locale);
  const price = formatCAD(startingPrice(item), locale);
  return (
    <li className="card group overflow-hidden">
      <Link
        href={`/menu/${item.slug}`}
        className="flex h-full flex-col focus-visible:outline-offset-[-3px]"
        data-testid={`menu-item-${item.slug}`}
      >
        <MenuImage src={item.imageUrl} alt="" className="aspect-[4/3]" />
        <div className="flex flex-1 flex-col gap-1 p-4">
          <h3 className="text-xl font-bold" lang="vi">
            {name.primary}
          </h3>
          <p className="text-sm text-coffee-600">{name.secondary}</p>
          <div className="mt-auto flex items-center justify-between pt-3">
            <span className="font-semibold">{t('menu.from', { price })}</span>
            {item.isSoldOut ? (
              <span className="rounded-full bg-lacquer-100 px-3 py-1 text-sm font-semibold text-lacquer-700">
                {t('menu.soldOut')}
              </span>
            ) : (
              <span className="text-sm font-semibold text-stool-blue-600 group-hover:underline">
                {t('menu.customize')} →
              </span>
            )}
          </div>
        </div>
      </Link>
    </li>
  );
}
