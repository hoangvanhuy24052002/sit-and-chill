'use client';

import {
  buildCartLine,
  defaultSelections,
  formatCAD,
  inactiveOptionIds,
  localized,
  MAX_LINE_QUANTITY,
  priceLine,
  type ItemOption,
  type MenuItem,
  type SelectionInput,
} from '@sitchill/core';
import Link from 'next/link';
import { useId, useMemo, useState } from 'react';
import { useCart } from '@/lib/cart/CartProvider';
import { useI18n } from '@/lib/i18n/client';
import { QuantityStepper } from './QuantityStepper';

const NONE = '__none__';

/**
 * Customize an item: only the option groups linked to it, as big tappable chips
 * (native radios/checkboxes underneath for keyboard and screen readers).
 * Ice is hidden while the drink is Hot.
 */
export function ItemCustomizer({ item }: { item: MenuItem }) {
  const { t, locale } = useI18n();
  const cart = useCart();
  const noteId = useId();
  const [selections, setSelections] = useState<SelectionInput[]>(() => defaultSelections(item));
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState('');
  const [added, setAdded] = useState(false);
  const [pop, setPop] = useState(false);

  const priced = useMemo(
    () => priceLine(item, { itemId: item.id, quantity, selections }),
    [item, quantity, selections],
  );
  const inactive = useMemo(() => inactiveOptionIds(item, selections), [item, selections]);
  const unavailable = !item.isVisible || item.isSoldOut;

  const chosen = (optionId: string) => selections.find((s) => s.optionId === optionId)?.choiceIds ?? [];
  const setChosen = (optionId: string, choiceIds: string[]) => {
    setAdded(false);
    setSelections((prev) => prev.map((s) => (s.optionId === optionId ? { ...s, choiceIds } : s)));
  };

  const add = () => {
    const line = buildCartLine(item, selections, quantity, note);
    if (!line) return;
    cart.add(line);
    setAdded(true);
    setPop(true);
    navigator.vibrate?.(15);
  };

  const delta = (cents: number) =>
    cents === 0 ? null : (
      <span className="chip-delta">
        {cents > 0 ? '+' : '−'}
        {formatCAD(Math.abs(cents), locale)}
      </span>
    );

  const renderOption = (option: ItemOption) => {
    if (inactive.has(option.id)) return null;
    const ids = chosen(option.id);
    const legend = (
      <legend className="mb-3 flex w-full flex-wrap items-baseline justify-between gap-x-3 text-xl font-extrabold">
        <span className="font-display">{localized(option.name, locale)}</span>
        <span className="font-sans text-sm font-semibold text-muted">
          {option.isRequired
            ? t('item.required')
            : option.selectionType === 'multiple' && option.maxSelect > 1
              ? t('item.chooseUpTo', { max: option.maxSelect })
              : t('common.optional')}
        </span>
      </legend>
    );

    if (option.selectionType === 'multiple') {
      const atMax = ids.length >= option.maxSelect;
      return (
        <fieldset key={option.id} data-testid={`option-${option.code}`}>
          {legend}
          <div className="flex flex-wrap gap-2">
            {option.choices.map((c) => {
              const checked = ids.includes(c.id);
              return (
                <label key={c.id} className="chip">
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={!c.isAvailable || (!checked && atMax)}
                    onChange={(e) =>
                      setChosen(option.id, e.target.checked ? [...ids, c.id] : ids.filter((x) => x !== c.id))
                    }
                  />
                  {checked && <span aria-hidden="true">✓</span>}
                  <span>{localized(c.name, locale)}</span>
                  {delta(c.priceDeltaCents)}
                </label>
              );
            })}
          </div>
        </fieldset>
      );
    }

    const name = `opt-${option.id}`;
    const value = ids[0] ?? NONE;
    return (
      <fieldset key={option.id} data-testid={`option-${option.code}`}>
        {legend}
        <div className="flex flex-wrap gap-2" role="radiogroup">
          {!option.isRequired && (
            <label className="chip">
              <input type="radio" name={name} checked={value === NONE} onChange={() => setChosen(option.id, [])} />
              <span>{t('item.none')}</span>
            </label>
          )}
          {option.choices.map((c) => (
            <label key={c.id} className="chip">
              <input
                type="radio"
                name={name}
                checked={value === c.id}
                disabled={!c.isAvailable}
                onChange={() => setChosen(option.id, [c.id])}
              />
              <span>{localized(c.name, locale)}</span>
              {delta(c.priceDeltaCents)}
            </label>
          ))}
        </div>
      </fieldset>
    );
  };

  return (
    <form
      className="card space-y-7 p-5 sm:p-6"
      onSubmit={(e) => {
        e.preventDefault();
        add();
      }}
    >
      {item.options.map(renderOption)}

      <div className="space-y-1">
        <label htmlFor={noteId} className="label">
          {t('item.note')} <span className="font-normal text-muted">({t('common.optional')})</span>
        </label>
        <input
          id={noteId}
          className="field"
          maxLength={140}
          value={note}
          placeholder={t('item.notePlaceholder')}
          onChange={(e) => setNote(e.target.value)}
        />
      </div>

      <div className="sticky bottom-3 z-10 -mx-2 flex flex-wrap items-center justify-between gap-4 rounded-full border-2 border-line bg-surface/95 p-2 backdrop-blur sm:static sm:mx-0 sm:rounded-none sm:border-0 sm:border-t-2 sm:bg-transparent sm:p-0 sm:pt-4">
        <QuantityStepper value={quantity} min={1} max={MAX_LINE_QUANTITY} onChange={setQuantity} label={t('item.quantity')} />
        <button
          type="submit"
          className={`btn btn-primary flex-1 text-lg sm:flex-none ${pop ? 'bounce-pop' : ''}`}
          onAnimationEnd={() => setPop(false)}
          disabled={unavailable || !priced.line}
          data-testid="add-to-cart"
        >
          {unavailable
            ? t('menu.soldOut')
            : t('item.addToCart', { price: formatCAD(priced.line?.lineTotalCents ?? 0, locale) })}
        </button>
      </div>

      <div aria-live="polite" role="status" className="min-h-[1.5rem]">
        {added && (
          <p className="flex flex-wrap items-center gap-3 rounded-2xl bg-success-soft px-4 py-3 font-bold text-success-ink">
            <span aria-hidden="true">🎉</span> {t('item.added')}
            <Link href="/cart" className="underline">
              {t('cart.checkout')} →
            </Link>
          </p>
        )}
      </div>
    </form>
  );
}
