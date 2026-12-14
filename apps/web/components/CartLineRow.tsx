'use client';

import { formatCAD, itemDisplayName, MAX_LINE_QUANTITY, type CartLine } from '@sitchill/core';
import { useI18n } from '@/lib/i18n/client';
import { ItemName } from './ItemName';
import { MenuImage } from './MenuImage';
import { QuantityStepper } from './QuantityStepper';

export function CartLineRow({
  line,
  onQuantity,
  onRemove,
  unitPriceCents,
  invalid,
}: {
  line: CartLine;
  onQuantity: (q: number) => void;
  onRemove: () => void;
  unitPriceCents?: number;
  invalid?: boolean;
}) {
  const { t, locale } = useI18n();
  const name = itemDisplayName(line.snapshot, locale);
  const unit = unitPriceCents ?? line.snapshot.unitPriceCents;
  return (
    <li className={`card flex gap-4 p-4 ${invalid ? 'ring-2 ring-primary' : ''}`}>
      <MenuImage src={line.snapshot.imageUrl} alt="" className="h-20 w-20 shrink-0 rounded-[14px] sm:h-24 sm:w-24" sizes="96px" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex justify-between gap-2">
          <ItemName name={name} />
          <p className="text-price shrink-0 font-extrabold">{formatCAD(unit * line.quantity, locale)}</p>
        </div>
        {line.snapshot.selectionSummary[locale] && (
          <p className="text-sm text-muted">{line.snapshot.selectionSummary[locale]}</p>
        )}
        {line.note && <p className="text-sm italic text-muted">“{line.note}”</p>}
        {invalid && <p className="text-sm font-semibold text-primary-ink">{t('item.unavailable')}</p>}
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <QuantityStepper value={line.quantity} min={1} max={MAX_LINE_QUANTITY} onChange={onQuantity} label={t('item.quantity')} />
          <button type="button" onClick={onRemove} className="min-h-[44px] px-2 text-left font-semibold text-primary-ink underline [overflow-wrap:anywhere]">
            {t('cart.remove', { name: name.primary })}
          </button>
        </div>
      </div>
    </li>
  );
}
