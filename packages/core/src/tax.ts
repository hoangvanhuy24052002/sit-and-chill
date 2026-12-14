import { applyBasisPoints } from './money.ts';
import type { TaxConfig } from './types.ts';

/** Seeded BC defaults. The live values come from the `tax_rates` table. */
export const BC_TAX_DEFAULTS: TaxConfig = {
  rates: [
    { code: 'GST', name: 'GST', rateBps: 500, active: true },
    { code: 'PST', name: 'PST (BC)', rateBps: 700, active: true },
  ],
  categories: [
    { code: 'prepared_food_beverage', name: 'Prepared food & beverages', rateCodes: ['GST'] },
    { code: 'pst_taxable', name: 'GST + PST (e.g. sweetened carbonated drinks)', rateCodes: ['GST', 'PST'] },
    { code: 'zero_rated', name: 'Zero-rated', rateCodes: [] },
  ],
};

export interface TaxableAmount {
  amountCents: number;
  taxCategoryCode: string;
}

export interface TaxLine {
  code: string;
  name: string;
  rateBps: number;
  taxableCents: number;
  amountCents: number;
}

export class UnknownTaxCategoryError extends Error {
  constructor(public readonly code: string) {
    super(`Unknown tax category: ${code}`);
  }
}

/**
 * Computes taxes for a set of amounts. Each tax is calculated once on the sum of
 * the amounts it applies to (invoice-level rounding, half-up to the cent).
 * Always returns a line for every active rate so receipts can show "PST $0.00".
 */
export function computeTaxes(amounts: TaxableAmount[], config: TaxConfig): TaxLine[] {
  const categories = new Map(config.categories.map((c) => [c.code, c]));
  const taxable = new Map<string, number>();

  for (const { amountCents, taxCategoryCode } of amounts) {
    const category = categories.get(taxCategoryCode);
    if (!category) throw new UnknownTaxCategoryError(taxCategoryCode);
    for (const rateCode of category.rateCodes) {
      taxable.set(rateCode, (taxable.get(rateCode) ?? 0) + amountCents);
    }
  }

  return config.rates
    .filter((r) => r.active)
    .map((rate) => {
      const taxableCents = taxable.get(rate.code) ?? 0;
      return {
        code: rate.code,
        name: rate.name,
        rateBps: rate.rateBps,
        taxableCents,
        amountCents: applyBasisPoints(taxableCents, rate.rateBps),
      };
    });
}
