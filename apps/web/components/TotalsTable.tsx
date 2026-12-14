import { formatCAD, formatRate, type Locale, type Translate } from '@sitchill/core';

export interface TotalsLike {
  subtotalCents: number;
  taxes: { code: string; name: string; rateBps: number; amountCents: number }[];
  totalCents: number;
}

/** Subtotal, GST and PST lines, total: used in the cart, checkout and receipt. */
export function TotalsTable({ totals, locale, t }: { totals: TotalsLike; locale: Locale; t: Translate }) {
  return (
    <dl className="space-y-1" data-testid="totals">
      <div className="flex justify-between">
        <dt>{t('order.subtotal')}</dt>
        <dd>{formatCAD(totals.subtotalCents, locale)}</dd>
      </div>
      {totals.taxes.map((tax) => (
        <div key={tax.code} className="flex justify-between text-coffee-700" data-testid={`tax-${tax.code}`}>
          <dt>{t('order.tax', { name: tax.code, rate: formatRate(tax.rateBps, locale) })}</dt>
          <dd>{formatCAD(tax.amountCents, locale)}</dd>
        </div>
      ))}
      <div className="flex justify-between border-t-2 border-cream-300 pt-2 text-lg font-bold">
        <dt>{t('order.total')}</dt>
        <dd data-testid="total">{formatCAD(totals.totalCents, locale)}</dd>
      </div>
    </dl>
  );
}
