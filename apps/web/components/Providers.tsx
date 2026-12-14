'use client';

import type { Locale } from '@sitchill/core';
import type { ReactNode } from 'react';
import { CartProvider } from '@/lib/cart/CartProvider';
import { LocaleProvider } from '@/lib/i18n/client';

export function Providers({ locale, children }: { locale: Locale; children: ReactNode }) {
  return (
    <LocaleProvider locale={locale}>
      <CartProvider>{children}</CartProvider>
    </LocaleProvider>
  );
}
