'use client';

import { formatCAD } from '@sitchill/core';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCart } from '@/lib/cart/CartProvider';
import { useI18n } from '@/lib/i18n/client';

const HIDDEN_ON = ['/cart', '/checkout', '/order', '/staff', '/account', '/menu/'];

/** Sticky bottom bar with item count and total; drops in when the cart fills up. */
export function CartBar() {
  const { t, locale } = useI18n();
  const { lines, count, hydrated } = useCart();
  const pathname = usePathname();
  if (!hydrated || count === 0 || HIDDEN_ON.some((p) => pathname.startsWith(p))) return null;

  const total = lines.reduce((sum, l) => sum + l.snapshot.unitPriceCents * l.quantity, 0);
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <Link
        href="/cart"
        data-testid="cart-bar"
        className="drop-in pointer-events-auto mx-auto flex min-h-[60px] max-w-xl items-center justify-between gap-3 rounded-full bg-inverse py-2 pl-3 pr-5 text-on-inverse shadow-[0_10px_30px_rgb(0_0_0/0.35)]"
      >
        <span className="flex items-center gap-3">
          <span key={count} className="bounce-pop grid h-11 min-w-11 place-items-center rounded-full bg-primary px-2 text-lg font-extrabold text-on-primary">
            {count}
          </span>
          <span className="font-bold">
            {count === 1 ? t('cartBar.one') : t('cartBar.many', { count })} · {formatCAD(total, locale)}
          </span>
        </span>
        <span className="font-extrabold">
          {t('cartBar.view')} <span aria-hidden="true">→</span>
        </span>
      </Link>
    </div>
  );
}
