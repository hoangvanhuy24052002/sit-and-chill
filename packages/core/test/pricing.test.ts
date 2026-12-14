import { describe, expect, it } from 'vitest';
import { BC_TAX_DEFAULTS, isOptionActive, priceCart, priceLine, startingPrice } from '../src/index.ts';
import { choiceId, makeCoffee, makeSoda, optionByCode } from './fixtures.ts';

describe('priceLine', () => {
  it('applies defaults when the customer selects nothing', () => {
    const coffee = makeCoffee();
    const { line, errors } = priceLine(coffee, { itemId: coffee.id, quantity: 2, selections: [] });
    expect(errors).toEqual([]);
    expect(line?.unitPriceCents).toBe(575);
    expect(line?.lineTotalCents).toBe(1150);
    expect(line?.selections.map((s) => s.choiceCode)).toEqual(['regular', 'iced', '100', 'normal', 'condensed']);
  });

  it('adds price deltas for size, milk, extra shot and toppings', () => {
    const c = makeCoffee();
    const { line } = priceLine(c, {
      itemId: c.id,
      quantity: 1,
      selections: [
        { optionId: optionByCode(c, 'size').id, choiceIds: [choiceId(c, 'size', 'large')] },
        { optionId: optionByCode(c, 'milk').id, choiceIds: [choiceId(c, 'milk', 'oat')] },
        { optionId: optionByCode(c, 'extra_shot').id, choiceIds: [choiceId(c, 'extra_shot', 'shot')] },
        {
          optionId: optionByCode(c, 'toppings').id,
          choiceIds: [choiceId(c, 'toppings', 'tapioca'), choiceId(c, 'toppings', 'grass_jelly')],
        },
      ],
    });
    // Large 6.75 + oat 0.75 + extra phin shot 1.25 + 2 toppings × 0.85
    expect(line?.unitPriceCents).toBe(675 + 75 + 125 + 170);
  });

  it('allows up to 3 toppings and rejects a 4th', () => {
    const c = makeCoffee();
    const toppings = optionByCode(c, 'toppings');
    const pick = (n: number) => [{ optionId: toppings.id, choiceIds: toppings.choices.slice(0, n).map((x) => x.id) }];
    const three = priceLine(c, { itemId: c.id, quantity: 1, selections: pick(3) });
    expect(three.errors).toEqual([]);
    expect(three.line?.unitPriceCents).toBe(575 + 3 * 85);
    const four = priceLine(c, { itemId: c.id, quantity: 1, selections: pick(4) });
    expect(four.errors.map((e) => e.code)).toEqual(['TOO_MANY_CHOICES']);
  });

  it('ignores the ice option when the drink is hot', () => {
    const c = makeCoffee();
    const hot = [{ optionId: optionByCode(c, 'temperature').id, choiceIds: [choiceId(c, 'temperature', 'hot')] }];
    expect(isOptionActive(c, hot, optionByCode(c, 'ice'))).toBe(false);
    expect(isOptionActive(c, [], optionByCode(c, 'ice'))).toBe(true);
    const { line, errors } = priceLine(c, {
      itemId: c.id,
      quantity: 1,
      selections: [...hot, { optionId: optionByCode(c, 'ice').id, choiceIds: [choiceId(c, 'ice', 'extra')] }],
    });
    expect(errors).toEqual([]);
    expect(line?.selections.map((s) => s.optionCode)).not.toContain('ice');
  });

  it('rejects too many toppings', () => {
    const c = makeCoffee();
    const toppings = optionByCode(c, 'toppings');
    const { errors } = priceLine(c, {
      itemId: c.id,
      quantity: 1,
      selections: [{ optionId: toppings.id, choiceIds: toppings.choices.map((x) => x.id) }],
    });
    expect(errors.map((e) => e.code)).toEqual(['TOO_MANY_CHOICES']);
  });

  it('rejects clearing a required option', () => {
    const c = makeCoffee();
    const { errors } = priceLine(c, {
      itemId: c.id,
      quantity: 1,
      selections: [{ optionId: optionByCode(c, 'size').id, choiceIds: [] }],
    });
    expect(errors.map((e) => e.code)).toEqual(['TOO_FEW_CHOICES']);
  });

  it('rejects two choices for a single-choice option', () => {
    const c = makeCoffee();
    const size = optionByCode(c, 'size');
    const { errors } = priceLine(c, {
      itemId: c.id,
      quantity: 1,
      selections: [{ optionId: size.id, choiceIds: size.choices.map((x) => x.id) }],
    });
    expect(errors.map((e) => e.code)).toContain('TOO_MANY_CHOICES');
  });

  it('rejects choices from another option or item (no price injection)', () => {
    const c = makeCoffee();
    const other = makeCoffee();
    const { errors } = priceLine(c, {
      itemId: c.id,
      quantity: 1,
      selections: [
        { optionId: optionByCode(c, 'size').id, choiceIds: [choiceId(other, 'size', 'large')] },
        { optionId: optionByCode(other, 'milk').id, choiceIds: [] },
      ],
    });
    expect(errors.map((e) => e.code).sort()).toEqual(['TOO_FEW_CHOICES', 'UNKNOWN_CHOICE', 'UNKNOWN_OPTION']);
  });

  it('rejects unavailable choices, sold-out and hidden items, bad quantities', () => {
    const c = makeCoffee();
    const oat = optionByCode(c, 'milk').choices.find((x) => x.code === 'oat');
    if (oat) oat.isAvailable = false;
    expect(
      priceLine(c, {
        itemId: c.id,
        quantity: 1,
        selections: [{ optionId: optionByCode(c, 'milk').id, choiceIds: [oat?.id ?? ''] }],
      }).errors.map((e) => e.code),
    ).toContain('CHOICE_UNAVAILABLE');

    const soldOut = makeCoffee({ isSoldOut: true });
    expect(priceLine(soldOut, { itemId: soldOut.id, quantity: 1, selections: [] }).errors[0]?.code).toBe(
      'ITEM_SOLD_OUT',
    );
    const hidden = makeCoffee({ isVisible: false });
    expect(priceLine(hidden, { itemId: hidden.id, quantity: 1, selections: [] }).errors[0]?.code).toBe(
      'ITEM_UNAVAILABLE',
    );
    for (const quantity of [0, -1, 21, 1.5]) {
      expect(priceLine(c, { itemId: c.id, quantity, selections: [] }).errors[0]?.code).toBe(
        'INVALID_QUANTITY',
      );
    }
    expect(priceLine(undefined, { itemId: 'x', quantity: 1, selections: [] }).errors[0]?.code).toBe(
      'ITEM_NOT_FOUND',
    );
  });

  it('dedupes repeated choice ids instead of double-charging', () => {
    const c = makeCoffee();
    const large = choiceId(c, 'size', 'large');
    const { line } = priceLine(c, {
      itemId: c.id,
      quantity: 1,
      selections: [{ optionId: optionByCode(c, 'size').id, choiceIds: [large, large] }],
    });
    expect(line?.unitPriceCents).toBe(675);
  });

  it('startingPrice includes default choices', () => {
    expect(startingPrice(makeCoffee())).toBe(575);
  });
});

describe('priceCart', () => {
  it('computes subtotal, GST, PST and total for a mixed order', () => {
    const coffee = makeCoffee();
    const soda = makeSoda();
    const result = priceCart(
      [coffee, soda],
      [
        { itemId: coffee.id, quantity: 2, selections: [] },
        { itemId: soda.id, quantity: 1, selections: [] },
      ],
      BC_TAX_DEFAULTS,
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.totals.subtotalCents).toBe(1650);
    expect(result.totals.taxes.map((t) => [t.code, t.amountCents])).toEqual([
      ['GST', 83], // 5% of 16.50 = 0.825 → 0.83
      ['PST', 35], // 7% of the soda only
    ]);
    expect(result.totals.taxCents).toBe(118);
    expect(result.totals.totalCents).toBe(1768);
  });

  it('Cà Phê Sữa Đá + Soda Chanh: GST on both, PST only on the soda', () => {
    const coffee = makeCoffee();
    const soda = makeSoda();
    const result = priceCart(
      [coffee, soda],
      [
        { itemId: coffee.id, quantity: 1, selections: [] },
        { itemId: soda.id, quantity: 1, selections: [] },
      ],
      BC_TAX_DEFAULTS,
    );
    if (!result.ok) throw new Error('expected ok');
    expect(result.lines.map((l) => l.taxCategoryCode)).toEqual(['GST_ONLY', 'GST_PST']);
    expect(result.totals.subtotalCents).toBe(1075);
    expect(result.totals.taxes).toEqual([
      { code: 'GST', name: 'GST', rateBps: 500, taxableCents: 1075, amountCents: 54 }, // 53.75
      { code: 'PST', name: 'PST (BC)', rateBps: 700, taxableCents: 500, amountCents: 35 },
    ]);
    expect(result.totals.totalCents).toBe(1164);
  });

  it('reports errors with line indexes and never returns a partial total', () => {
    const coffee = makeCoffee();
    const result = priceCart(
      [coffee],
      [
        { itemId: coffee.id, quantity: 1, selections: [] },
        { itemId: '00000000-0000-4000-8000-999999999999', quantity: 1, selections: [] },
      ],
      BC_TAX_DEFAULTS,
    );
    expect(result).toEqual({
      ok: false,
      errors: [{ code: 'ITEM_NOT_FOUND', lineIndex: 1, itemId: '00000000-0000-4000-8000-999999999999' }],
    });
  });
});
