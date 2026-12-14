import Link from 'next/link';
import { formatCAD, itemDisplayName, startingPrice, type Locale, type MenuItem, type Translate } from '@sitchill/core';
import { Badges } from './Badges';
import { ItemName } from './ItemName';
import { MenuImage } from './MenuImage';
import { QuickAddButton } from './QuickAddButton';

/**
 * Menu card: big drink photo as the hero, sticker badges, English-first name,
 * price(s) and a quick-add "+" (default options). Tapping the card customizes.
 * Works in server and client trees (no hooks of its own).
 */
export function MenuItemCard({
  item,
  locale,
  t,
  className = '',
  priority = false,
}: {
  item: MenuItem;
  locale: Locale;
  t: Translate;
  className?: string;
  priority?: boolean;
}) {
  const name = itemDisplayName(item, locale);
  const price =
    item.priceLargeCents !== null
      ? t('menu.regularLarge', {
          regular: formatCAD(item.priceRegularCents, locale),
          large: formatCAD(item.priceLargeCents, locale),
        })
      : formatCAD(startingPrice(item), locale);
  return (
    <li className={`card group relative flex flex-col overflow-hidden transition-transform hover:-translate-y-1 ${className}`}>
      <div className="relative">
        <MenuImage src={item.imageUrl} alt={name.primary} className="aspect-square" priority={priority} />
        <Badges badges={item.badges} t={t} className="absolute left-2 top-2 sm:left-3 sm:top-3" />
        {item.isSoldOut && (
          <span className="absolute inset-x-0 bottom-0 bg-inverse/90 py-1.5 text-center font-bold text-on-inverse">
            {t('menu.soldOut')}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-3 sm:gap-3 sm:p-4">
        <Link
          href={`/menu/${item.slug}`}
          data-testid={`menu-item-${item.slug}`}
          className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:rounded-[var(--radius-lg)] focus-visible:after:outline focus-visible:after:outline-3 focus-visible:after:outline-focus"
        >
          <ItemName name={name} size="card" as="h3" />
        </Link>
        <div className="mt-auto flex items-end justify-between gap-2">
          <p className="text-price font-extrabold leading-tight">{price}</p>
          {!item.isSoldOut && <QuickAddButton item={item} />}
        </div>
      </div>
    </li>
  );
}
