'use client';

import Link from 'next/link';
import { useCart } from '@/lib/cart/CartProvider';
import { useI18n } from '@/lib/i18n/client';
import { errorKey, useQuote } from '@/lib/useQuote';
import { CartLineRow } from './CartLineRow';
import { Mascot } from './Mascot';
import { PhinLoader } from './PhinLoader';
import { TotalsTable } from './TotalsTable';
import { UberEatsButton } from './UberEatsButton';

export function CartView({ uberEatsUrl }: { uberEatsUrl: string }) {
  const { t, locale } = useI18n();
  const cart = useCart();
  const { quote, error, loading } = useQuote(cart.lines, cart.hydrated);

  if (!cart.hydrated) return <PhinLoader label={t('a11y.loading')} />;

  return (
    <div className="space-y-6">
      <h1 className="text-4xl font-extrabold">{t('cart.title')}</h1>
      {cart.lines.length === 0 ? (
        <div className="card flex flex-col items-center gap-4 p-8 text-center">
          <Mascot mood="sleepy" size={130} />
          <p className="text-xl font-bold">{t('cart.empty')}</p>
          <Link href="/menu" className="btn btn-primary">
            {t('cart.browse')}
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
          <ul className="space-y-3" aria-label={t('cart.title')}>
            {cart.lines.map((line, i) => (
              <CartLineRow
                key={line.key}
                line={line}
                unitPriceCents={quote?.lines[i]?.unitPriceCents}
                invalid={error?.lineIndexes.includes(i)}
                onQuantity={(q) => cart.update(line.key, q)}
                onRemove={() => cart.remove(line.key)}
              />
            ))}
          </ul>
          <aside className="card h-fit space-y-4 p-5" aria-labelledby="summary-heading" aria-busy={loading}>
            <h2 id="summary-heading" className="text-2xl font-bold">
              {t('checkout.summary')}
            </h2>
            {error && (
              <p role="alert" className="rounded-md bg-primary-soft p-3 font-semibold text-primary-ink">
                {error.lineIndexes.length > 0 ? t('cart.someUnavailable') : t(errorKey(error.code))}
              </p>
            )}
            {quote ? (
              <>
                <TotalsTable totals={quote.totals} locale={locale} t={t} />
                <p className="text-sm text-muted">{t('cart.confirmedByCafe')}</p>
              </>
            ) : (
              !error && <PhinLoader label={t('a11y.loading')} size={56} />
            )}
            <Link
              href="/checkout"
              aria-disabled={!quote || undefined}
              onClick={(e) => !quote && e.preventDefault()}
              className={`btn btn-primary w-full text-lg ${!quote ? 'pointer-events-none opacity-60' : ''}`}
              data-testid="go-to-checkout"
            >
              {t('cart.checkout')}
            </Link>
            <div className="border-t-2 border-line pt-4">
              <p className="mb-2 text-sm text-muted">{t('cart.orDelivery')}</p>
              <UberEatsButton url={uberEatsUrl} t={t} className="w-full" />
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
