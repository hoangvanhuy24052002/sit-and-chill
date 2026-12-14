'use client';

import { itemDisplayName, quickAddLine, type MenuItem } from '@sitchill/core';
import { useState } from 'react';
import { useCart } from '@/lib/cart/CartProvider';
import { useI18n } from '@/lib/i18n/client';

/** Round "+" button: adds the item with its default options (tap 2 of "quick add in 2 taps"). */
export function QuickAddButton({ item, className = '' }: { item: MenuItem; className?: string }) {
  const { t, locale } = useI18n();
  const cart = useCart();
  const [pop, setPop] = useState(false);
  const [message, setMessage] = useState('');
  const name = itemDisplayName(item, locale).primary;
  const line = quickAddLine(item);
  if (!line) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => {
          cart.add(line);
          setPop(true);
          setMessage(t('menu.quickAdded', { name }));
          navigator.vibrate?.(12);
        }}
        aria-label={t('menu.quickAdd', { name })}
        data-testid={`quick-add-${item.slug}`}
        className={`relative z-10 grid h-12 w-12 shrink-0 place-items-center rounded-full border-2 border-ink bg-mango text-2xl font-black text-on-mango shadow-pop transition-transform hover:scale-105 ${pop ? 'bounce-pop' : ''} ${className}`}
        onAnimationEnd={() => setPop(false)}
      >
        <span aria-hidden="true">+</span>
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {message}
      </span>
    </>
  );
}
