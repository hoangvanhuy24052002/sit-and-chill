import { describe, expect, it } from 'vitest';
import { filterItems, quickAddLine, trendingItems, type MenuCategory } from '../src/index.ts';
import { id, makeCoffee, makeSoda } from './fixtures.ts';

describe('menu helpers', () => {
  const coffee = makeCoffee();
  const soda = makeSoda();
  const tea = makeCoffee({ id: id(), slug: 'tra-tac', badges: [], caffeine: 'low', sortOrder: 2 });
  const egg = makeCoffee({ id: id(), slug: 'ca-phe-trung', badges: ['must_try'], sortOrder: 1 });

  it('filters vegan and caffeine-free items', () => {
    expect(filterItems([coffee, soda, tea], { vegan: true }).map((i) => i.slug)).toEqual(['soda-chanh']);
    expect(filterItems([coffee, soda, tea], { noCaffeine: true }).map((i) => i.slug)).toEqual(['soda-chanh']);
    expect(filterItems([coffee, soda, tea], {})).toHaveLength(3);
  });

  it('trending lists best sellers, then must-try items', () => {
    const menu: MenuCategory[] = [{ id: id(), slug: 'c', name: { en: '', fr: '', vi: '' }, sortOrder: 0, items: [egg, tea, coffee] }];
    expect(trendingItems(menu).map((i) => i.slug)).toEqual(['ca-phe-sua-da', 'ca-phe-trung']);
  });

  it('quick add uses default options and skips sold-out items', () => {
    const line = quickAddLine(coffee);
    expect(line?.quantity).toBe(1);
    expect(line?.snapshot.unitPriceCents).toBe(575);
    expect(quickAddLine({ ...coffee, isSoldOut: true })).toBeNull();
  });
});
