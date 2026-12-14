import { describe, expect, it } from 'vitest';
import { applyBasisPoints, BC_TAX_DEFAULTS, computeTaxes, UnknownTaxCategoryError } from '../src/index.ts';

describe('applyBasisPoints', () => {
  it('rounds half up to the cent', () => {
    expect(applyBasisPoints(1000, 500)).toBe(50);
    expect(applyBasisPoints(1234, 500)).toBe(62); // 61.7
    expect(applyBasisPoints(1230, 500)).toBe(62); // 61.5 → 62
    expect(applyBasisPoints(1229, 500)).toBe(61); // 61.45
    expect(applyBasisPoints(0, 700)).toBe(0);
  });
  it('rejects non-integers and negatives', () => {
    expect(() => applyBasisPoints(10.5, 500)).toThrow();
    expect(() => applyBasisPoints(-1, 500)).toThrow();
  });
});

describe('BC taxes (GST 5% on all, PST 7% only on PST-taxable)', () => {
  it('coffee and food are GST only', () => {
    const taxes = computeTaxes(
      [{ amountCents: 575, taxCategoryCode: 'prepared_food_beverage' }],
      BC_TAX_DEFAULTS,
    );
    expect(taxes).toEqual([
      { code: 'GST', name: 'GST', rateBps: 500, taxableCents: 575, amountCents: 29 },
      { code: 'PST', name: 'PST (BC)', rateBps: 700, taxableCents: 0, amountCents: 0 },
    ]);
  });

  it('sweetened carbonated drinks get GST + PST', () => {
    const taxes = computeTaxes([{ amountCents: 495, taxCategoryCode: 'pst_taxable' }], BC_TAX_DEFAULTS);
    expect(taxes.find((t) => t.code === 'GST')?.amountCents).toBe(25); // 24.75
    expect(taxes.find((t) => t.code === 'PST')?.amountCents).toBe(35); // 34.65
  });

  it('mixed basket: GST on everything, PST only on the soda', () => {
    const taxes = computeTaxes(
      [
        { amountCents: 1150, taxCategoryCode: 'prepared_food_beverage' },
        { amountCents: 495, taxCategoryCode: 'pst_taxable' },
        { amountCents: 300, taxCategoryCode: 'zero_rated' },
      ],
      BC_TAX_DEFAULTS,
    );
    expect(taxes.find((t) => t.code === 'GST')).toMatchObject({ taxableCents: 1645, amountCents: 82 });
    expect(taxes.find((t) => t.code === 'PST')).toMatchObject({ taxableCents: 495, amountCents: 35 });
  });

  it('uses rates from config (owner can change them in the database)', () => {
    const config = {
      ...BC_TAX_DEFAULTS,
      rates: BC_TAX_DEFAULTS.rates.map((r) => (r.code === 'PST' ? { ...r, rateBps: 1000 } : r)),
    };
    const taxes = computeTaxes([{ amountCents: 1000, taxCategoryCode: 'pst_taxable' }], config);
    expect(taxes.find((t) => t.code === 'PST')?.amountCents).toBe(100);
  });

  it('skips inactive rates', () => {
    const config = {
      ...BC_TAX_DEFAULTS,
      rates: BC_TAX_DEFAULTS.rates.map((r) => (r.code === 'PST' ? { ...r, active: false } : r)),
    };
    expect(computeTaxes([{ amountCents: 1000, taxCategoryCode: 'pst_taxable' }], config)).toHaveLength(1);
  });

  it('throws on unknown tax category rather than under-charging', () => {
    expect(() => computeTaxes([{ amountCents: 100, taxCategoryCode: 'nope' }], BC_TAX_DEFAULTS)).toThrow(
      UnknownTaxCategoryError,
    );
  });
});
