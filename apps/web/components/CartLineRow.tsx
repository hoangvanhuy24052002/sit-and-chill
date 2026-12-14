'use client';

import { formatCAD, itemDisplayName, MAX_LINE_QUANTITY, type CartLine } from '@sitchill/core';
import { useI18n } from '@/lib/i18n/client';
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
    <li className={`card flex gap-4 p-4 ${invalid ? 'ring-2 ring-lacquer-600' : ''}`}>
      <MenuImage src={line.snapshot.imageUrl} alt="" className="h-20 w-20 shrink-0 rounded-md" sizes="80px" />
      <div className="flex flex-1 flex-col gap-1">
        <div className="flex justify-between gap-2">
          <div>
            <p className="font-bold" lang="vi">
              {name.primary}
            </p>
            <p className="text-sm text-coffee-600">{name.secondary}</p>
          </div>
          <p className="font-semibold">{formatCAD(unit * line.quantity, locale)}</p>
        </div>
        {line.snapshot.selectionSummary[locale] && (
          <p className="text-sm text-coffee-700">{line.snapshot.selectionSummary[locale]}</p>
        )}
        {line.note && <p className="text-sm italic text-coffee-700">“{line.note}”</p>}
        {invalid && <p className="text-sm font-semibold text-lacquer-700">{t('item.unavailable')}</p>}
        <div className="mt-2 flex items-center justify-between">
          <QuantityStepper value={line.quantity} min={1} max={MAX_LINE_QUANTITY} onChange={onQuantity} label={t('item.quantity')} />
          <button type="button" onClick={onRemove} className="min-h-[44px] px-2 font-semibold text-lacquer-700 underline">
            {t('cart.remove', { name: name.primary })}
          </button>
        </div>
      </div>
    </li>
  );
}
