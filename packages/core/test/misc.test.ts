import { describe, expect, it } from 'vitest';
import {
  addToCart,
  buildCartLine,
  canStaffTransition,
  cartCount,
  checkoutRequestSchema,
  formatCAD,
  formatPickupNumber,
  getUberEatsLink,
  itemDisplayName,
  lineKey,
  messages,
  PICKUP_NUMBER_PATTERN,
  setQuantity,
  settingsUpdateSchema,
  toLineInputs,
  translate,
} from '../src/index.ts';
import { choiceId, id, makeCoffee, optionByCode } from './fixtures.ts';

describe('pickup numbers', () => {
  it('formats A-001 … A-999 then rolls to B-001', () => {
    expect(formatPickupNumber(1)).toBe('A-001');
    expect(formatPickupNumber(42)).toBe('A-042');
    expect(formatPickupNumber(999)).toBe('A-999');
    expect(formatPickupNumber(1000)).toBe('B-001');
    expect(formatPickupNumber(42).match(PICKUP_NUMBER_PATTERN)).toBeTruthy();
    expect(() => formatPickupNumber(0)).toThrow();
  });
});

describe('order status transitions', () => {
  it('allows forward, undo and early cancel only', () => {
    expect(canStaffTransition('received', 'preparing')).toBe(true);
    expect(canStaffTransition('preparing', 'ready')).toBe(true);
    expect(canStaffTransition('ready', 'picked_up')).toBe(true);
    expect(canStaffTransition('ready', 'preparing')).toBe(true);
    expect(canStaffTransition('received', 'cancelled')).toBe(true);
    expect(canStaffTransition('ready', 'cancelled')).toBe(false);
    expect(canStaffTransition('received', 'ready')).toBe(false);
    expect(canStaffTransition('pending_payment', 'received')).toBe(false);
    expect(canStaffTransition('picked_up', 'ready')).toBe(false);
  });
});

describe('Uber Eats button', () => {
  it('is "coming soon" while the URL is empty or invalid', () => {
    expect(getUberEatsLink('')).toEqual({ state: 'coming_soon' });
    expect(getUberEatsLink(null)).toEqual({ state: 'coming_soon' });
    expect(getUberEatsLink('javascript:alert(1)')).toEqual({ state: 'coming_soon' });
    expect(getUberEatsLink('http://ubereats.com/x')).toEqual({ state: 'coming_soon' });
  });
  it('is active with a valid https URL', () => {
    expect(getUberEatsLink(' https://www.ubereats.com/ca/store/sit-chill ')).toEqual({
      state: 'active',
      href: 'https://www.ubereats.com/ca/store/sit-chill',
    });
  });
});

describe('cart', () => {
  it('merges identical lines and keeps different customizations separate', () => {
    const c = makeCoffee();
    const plain = buildCartLine(c, [], 1);
    const large = buildCartLine(
      c,
      [{ optionId: optionByCode(c, 'size').id, choiceIds: [choiceId(c, 'size', 'large')] }],
      1,
    );
    if (!plain || !large) throw new Error('invalid');
    let cart = addToCart([], plain);
    cart = addToCart(cart, plain);
    cart = addToCart(cart, large);
    expect(cart).toHaveLength(2);
    expect(cartCount(cart)).toBe(3);
    expect(large.snapshot.unitPriceCents).toBe(675);
    expect(large.snapshot.selectionSummary.en).toContain('large');
    cart = setQuantity(cart, cart[0]?.key ?? '', 0);
    expect(cart).toHaveLength(1);
    expect(toLineInputs(cart)[0]).not.toHaveProperty('snapshot');
  });
  it('line key is independent of selection order', () => {
    const a = lineKey({ itemId: 'i', quantity: 1, selections: [{ optionId: 'a', choiceIds: ['2', '1'] }, { optionId: 'b', choiceIds: [] }] });
    const b = lineKey({ itemId: 'i', quantity: 1, selections: [{ optionId: 'b', choiceIds: [] }, { optionId: 'a', choiceIds: ['1', '2'] }] });
    expect(a).toBe(b);
  });
});

describe('validation', () => {
  const valid = {
    lines: [{ itemId: id(), quantity: 1, selections: [] }],
    customer: { name: 'Linh', email: 'linh@example.com', marketingOptIn: false },
    pickup: { type: 'asap' },
    locale: 'vi',
  };
  it('accepts a valid checkout and defaults marketing opt-in to false', () => {
    const parsed = checkoutRequestSchema.parse({ ...valid, customer: { name: 'A', email: 'a@b.co' } });
    expect(parsed.customer.marketingOptIn).toBe(false);
  });
  it('ignores client-sent prices (unknown keys are stripped)', () => {
    const parsed = checkoutRequestSchema.parse({ ...valid, totalCents: 1, lines: [{ ...valid.lines[0], unitPriceCents: 0 }] });
    expect(parsed).not.toHaveProperty('totalCents');
    expect(parsed.lines[0]).not.toHaveProperty('unitPriceCents');
  });
  it('rejects bad input', () => {
    expect(checkoutRequestSchema.safeParse({ ...valid, lines: [] }).success).toBe(false);
    expect(checkoutRequestSchema.safeParse({ ...valid, customer: { name: '', email: 'x' } }).success).toBe(false);
    expect(checkoutRequestSchema.safeParse({ ...valid, locale: 'de' }).success).toBe(false);
    expect(
      checkoutRequestSchema.safeParse({ ...valid, pickup: { type: 'scheduled', at: 'tomorrow' } }).success,
    ).toBe(false);
  });
  it('settings only accept empty or https Uber Eats URLs', () => {
    const base = { onlineOrderingPaused: false, pauseMessage: '', pickupLeadMinutes: 10, slotIntervalMinutes: 15 };
    expect(settingsUpdateSchema.safeParse({ ...base, uberEatsUrl: '' }).success).toBe(true);
    expect(settingsUpdateSchema.safeParse({ ...base, uberEatsUrl: 'https://ubereats.com/a' }).success).toBe(true);
    expect(settingsUpdateSchema.safeParse({ ...base, uberEatsUrl: 'javascript:alert(1)' }).success).toBe(false);
  });
});

describe('i18n', () => {
  it('French and Vietnamese have every key and keep the same placeholders', () => {
    const placeholders = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
    for (const [key, value] of Object.entries(messages.en)) {
      for (const locale of ['fr', 'vi'] as const) {
        const translated = messages[locale][key as keyof typeof messages.en];
        expect(translated, `${locale}:${key}`).toBeTruthy();
        expect(placeholders(translated), `${locale}:${key}`).toEqual(placeholders(value));
      }
    }
  });
  it('interpolates variables', () => {
    expect(translate('fr', 'item.addToCart', { price: '5,75 $' })).toBe('Ajouter au panier · 5,75 $');
  });
  it('shows the UI language name first and Vietnamese underneath', () => {
    const c = makeCoffee();
    expect(itemDisplayName(c, 'en')).toEqual({
      primary: 'Iced Coffee with Condensed Milk',
      secondary: 'Cà Phê Sữa Đá',
      primaryLang: 'en',
      secondaryLang: 'vi',
    });
    expect(itemDisplayName(c, 'fr')).toMatchObject({ primary: 'Café glacé au lait concentré', secondary: 'Cà Phê Sữa Đá' });
    expect(itemDisplayName(c, 'vi')).toMatchObject({ primary: 'Cà Phê Sữa Đá', secondary: 'Iced Coffee with Condensed Milk' });
    // No duplicate subtitle when the names match.
    expect(itemDisplayName({ nameEn: 'Matcha Latte', nameFr: 'Matcha latte', nameVi: 'Matcha Latte' }, 'en').secondary).toBe('');
  });
  it('formats CAD per locale', () => {
    expect(formatCAD(575, 'en')).toBe('$5.75');
    expect(formatCAD(575, 'fr').replace(/\s/g, ' ')).toBe('5,75 $');
  });
});
