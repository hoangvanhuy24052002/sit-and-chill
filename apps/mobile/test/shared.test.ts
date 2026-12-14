import { colors } from '@sitchill/ui';
import { BC_TAX_DEFAULTS, computeTaxes, getUberEatsLink, translate } from '@sitchill/core';
import { describe, expect, it } from 'vitest';

// The mobile app consumes the same shared packages as the web app.
describe('mobile ↔ shared packages', () => {
  it('uses the shared design tokens', () => {
    expect(colors.lacquer[600]).toBe('#B3261E');
  });
  it('uses the shared tax logic', () => {
    const [gst] = computeTaxes([{ amountCents: 1000, taxCategoryCode: 'prepared_food_beverage' }], BC_TAX_DEFAULTS);
    expect(gst?.amountCents).toBe(50);
  });
  it('uses the shared Uber Eats rule and translations', () => {
    expect(getUberEatsLink('').state).toBe('coming_soon');
    expect(translate('vi', 'nav.cart')).toBe('Giỏ hàng');
  });
});
