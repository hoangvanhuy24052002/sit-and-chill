import { colors, themes } from '@sitchill/ui';
import { BC_TAX_DEFAULTS, computeTaxes, getUberEatsLink, translate } from '@sitchill/core';
import { describe, expect, it } from 'vitest';

// The mobile app consumes the same shared packages as the web app.
describe('mobile ↔ shared packages', () => {
  it('uses the shared design tokens', () => {
    expect(colors.stoolRed[600]).toBe(themes.light.primary);
    expect(Object.keys(themes.night)).toEqual(Object.keys(themes.light));
  });
  it('uses the shared BC tax logic (GST everywhere, PST only on GST_PST)', () => {
    const taxes = computeTaxes(
      [
        { amountCents: 575, taxCategoryCode: 'GST_ONLY' },
        { amountCents: 500, taxCategoryCode: 'GST_PST' },
      ],
      BC_TAX_DEFAULTS,
    );
    expect(taxes.map((t) => [t.code, t.amountCents])).toEqual([
      ['GST', 54],
      ['PST', 35],
    ]);
  });
  it('uses the shared Uber Eats rule and translations', () => {
    expect(getUberEatsLink('').state).toBe('coming_soon');
    expect(translate('vi', 'nav.cart')).toBe('Giỏ hàng');
  });
});
