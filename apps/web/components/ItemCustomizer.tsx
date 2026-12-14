'use client';

import {
  buildCartLine,
  defaultSelections,
  formatCAD,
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

export function ItemCustomizer({ item }: { item: MenuItem }) {
  const { t, locale } = useI18n();
  const cart = useCart();
  const noteId = useId();
  const [selections, setSelections] = useState<SelectionInput[]>(() => defaultSelections(item));
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState('');
  const [added, setAdded] = useState(false);

  const priced = useMemo(
    () => priceLine(item, { itemId: item.id, quantity, selections }),
    [item, quantity, selections],
  );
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
  };

  const delta = (cents: number) =>
    cents === 0 ? '' : ` (${cents > 0 ? '+' : '−'}${formatCAD(Math.abs(cents), locale)})`;

  const renderOption = (option: ItemOption) => {
    const ids = chosen(option.id);
    const legend = (
      <legend className="mb-2 flex w-full items-center justify-between text-lg font-bold">
        <span>{localized(option.name, locale)}</span>
        <span className="text-sm font-normal text-coffee-600">
          {option.isRequired
            ? t('item.required')
            : option.selectionType === 'multiple'
              ? t('item.chooseUpTo', { max: option.maxSelect })
              : t('common.optional')}
        </span>
      </legend>
    );
    const choiceClass =
      'flex min-h-[44px] cursor-pointer items-center gap-3 rounded-md border-2 border-cream-300 bg-white px-3 py-2 has-[:checked]:border-coffee-800 has-[:checked]:bg-cream-100 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50';

    if (option.selectionType === 'multiple') {
      const atMax = ids.length >= option.maxSelect;
      return (
        <fieldset key={option.id} className="space-y-2">
          {legend}
          <div className="grid gap-2 sm:grid-cols-2">
            {option.choices.map((c) => {
              const checked = ids.includes(c.id);
              return (
                <label key={c.id} className={choiceClass}>
                  <input
                    type="checkbox"
                    className="h-5 w-5 accent-lacquer-600"
                    checked={checked}
                    disabled={!c.isAvailable || (!checked && atMax)}
                    onChange={(e) =>
                      setChosen(option.id, e.target.checked ? [...ids, c.id] : ids.filter((x) => x !== c.id))
                    }
                  />
                  <span>
                    {localized(c.name, locale)}
                    <span className="text-coffee-600">{delta(c.priceDeltaCents)}</span>
                  </span>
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
      <fieldset key={option.id} className="space-y-2">
        {legend}
        <div className="grid gap-2 sm:grid-cols-2" role="radiogroup">
          {!option.isRequired && (
            <label className={choiceClass}>
              <input
                type="radio"
                name={name}
                className="h-5 w-5 accent-lacquer-600"
                checked={value === NONE}
                onChange={() => setChosen(option.id, [])}
              />
              <span>{t('item.none')}</span>
            </label>
          )}
          {option.choices.map((c) => (
            <label key={c.id} className={choiceClass}>
              <input
                type="radio"
                name={name}
                className="h-5 w-5 accent-lacquer-600"
                checked={value === c.id}
                disabled={!c.isAvailable}
                onChange={() => setChosen(option.id, [c.id])}
              />
              <span>
                {localized(c.name, locale)}
                <span className="text-coffee-600">{delta(c.priceDeltaCents)}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
    );
  };

  return (
    <form
      className="card space-y-6 p-5"
      onSubmit={(e) => {
        e.preventDefault();
        add();
      }}
    >
      {item.options.map(renderOption)}

      <div className="space-y-1">
        <label htmlFor={noteId} className="label">
          {t('item.note')} <span className="font-normal text-coffee-600">({t('common.optional')})</span>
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

      <div className="flex flex-wrap items-center justify-between gap-4 border-t-2 border-cream-200 pt-4">
        <QuantityStepper value={quantity} min={1} max={MAX_LINE_QUANTITY} onChange={setQuantity} label={t('item.quantity')} />
        <button
          type="submit"
          className="btn btn-primary flex-1 text-lg sm:flex-none"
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
          <p className="flex flex-wrap items-center gap-3 rounded-md bg-bamboo-100 px-3 py-2 font-semibold text-bamboo-700">
            ✓ {t('item.added')}
            <Link href="/cart" className="underline">
              {t('cart.checkout')} →
            </Link>
          </p>
        )}
      </div>
    </form>
  );
}
