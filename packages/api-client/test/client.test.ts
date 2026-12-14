import { describe, expect, it, vi } from 'vitest';
import { ApiRequestError, createApiClient, mapCategory, mapHours, reorderLines, type CategoryRow } from '../src/index.ts';

const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

const sizeGroup = {
  id: uuid(10), code: 'size', name_en: 'Size', name_fr: 'Format', name_vi: 'Cỡ', selection_type: 'single' as const,
  is_required: true, min_select: 1, max_select: 1, sort_order: 1,
  option_group_choices: [
    { id: uuid(12), code: 'large', name_en: 'L', name_fr: 'G', name_vi: 'L', price_delta_cents: 0, is_default: false, is_available: true, sort_order: 2 },
    { id: uuid(11), code: 'regular', name_en: 'R', name_fr: 'R', name_vi: 'V', price_delta_cents: 0, is_default: true, is_available: true, sort_order: 1 },
  ],
};
const tempGroup = {
  id: uuid(20), code: 'temperature', name_en: 'Temp', name_fr: 'Temp', name_vi: 'Nhiệt', selection_type: 'single' as const,
  is_required: true, min_select: 1, max_select: 1, sort_order: 2,
  option_group_choices: [
    { id: uuid(22), code: 'iced', name_en: 'Iced', name_fr: 'Glacé', name_vi: 'Đá', price_delta_cents: 0, is_default: true, is_available: true, sort_order: 1 },
    { id: uuid(21), code: 'hot', name_en: 'Hot', name_fr: 'Chaud', name_vi: 'Nóng', price_delta_cents: 0, is_default: false, is_available: true, sort_order: 2 },
  ],
};

const categoryRow: CategoryRow = {
  id: uuid(1),
  slug: 'coffee',
  name_en: 'Coffee',
  name_fr: 'Café',
  name_vi: 'Cà phê',
  sort_order: 1,
  menu_items: [
    {
      id: uuid(3), slug: 'b', category_id: uuid(1), name_vi: 'B', name_en: 'B', name_fr: 'B',
      description_en: '', description_fr: '', description_vi: '', price_regular_cents: 500, price_large_cents: null,
      badges: ['vegan', 'not-a-badge'], allergens: [], caffeine: 'none', image_url: null,
      tax_category_code: 'GST_PST', is_visible: true, is_sold_out: false, sort_order: 2,
      // Linked to size, but single-size: the size option is dropped.
      menu_item_option_groups: [{ sort_order: 0, default_choice_id: null, option_groups: sizeGroup }],
    },
    {
      id: uuid(2), slug: 'a', category_id: uuid(1), name_vi: 'A', name_en: 'A', name_fr: 'A',
      description_en: '', description_fr: '', description_vi: '', price_regular_cents: 575, price_large_cents: 675,
      badges: ['best_seller'], allergens: ['dairy'], caffeine: 'high', image_url: null,
      tax_category_code: 'GST_ONLY', is_visible: true, is_sold_out: false, sort_order: 1,
      menu_item_option_groups: [
        { sort_order: 2, default_choice_id: uuid(21), option_groups: tempGroup },
        { sort_order: 1, default_choice_id: null, option_groups: sizeGroup },
      ],
    },
  ],
};

describe('mappers', () => {
  it('maps and sorts categories, items and choices', () => {
    const cat = mapCategory(categoryRow);
    expect(cat.items.map((i) => i.slug)).toEqual(['a', 'b']);
    expect(cat.items[0]?.options[0]?.choices.map((c) => c.code)).toEqual(['regular', 'large']);
    expect(cat.name.vi).toBe('Cà phê');
  });
  it('prices Large from the two item prices and drops size on single-size items', () => {
    const [a, b] = mapCategory(categoryRow).items;
    expect(a?.options.map((o) => o.code)).toEqual(['size', 'temperature']);
    expect(a?.options[0]?.choices.map((c) => [c.code, c.priceDeltaCents])).toEqual([['regular', 0], ['large', 100]]);
    expect(b?.options).toEqual([]);
    expect(b?.badges).toEqual(['vegan']);
  });
  it('applies the per-item default choice', () => {
    const temp = mapCategory(categoryRow).items[0]?.options[1];
    expect(temp?.choices.filter((c) => c.isDefault).map((c) => c.code)).toEqual(['hot']);
  });
  it('trims Postgres time values to HH:mm', () => {
    expect(mapHours([{ weekday: 1, opens: '07:30:00', closes: '19:00:00' }])).toEqual([
      { weekday: 1, opens: '07:30', closes: '19:00' },
    ]);
  });
});

describe('reorderLines', () => {
  const items = mapCategory(categoryRow).items;
  it('rebuilds lines at current prices and skips missing items', () => {
    const { lines, skipped } = reorderLines(
      {
        items: [
          { menuItemId: uuid(2), nameVi: 'A', nameEn: 'A', nameFr: 'A', quantity: 2, note: null,
            selections: [{ optionId: uuid(10), choiceId: uuid(12) }] },
          { menuItemId: uuid(99), nameVi: 'X', nameEn: 'X', nameFr: 'X', quantity: 1, note: null, selections: [] },
        ],
      },
      items,
    );
    expect(skipped).toBe(1);
    expect(lines).toHaveLength(1);
    expect(lines[0]?.snapshot.unitPriceCents).toBe(675);
    expect(lines[0]?.quantity).toBe(2);
  });
});

describe('createApiClient', () => {
  it('sends JSON with the bearer token and validates the response', async () => {
    const fetchMock = vi.fn(async () =>
      new Response(JSON.stringify({ isOpen: true, paused: false, asapAvailable: true, leadMinutes: 10, slots: [] }), { status: 200 }),
    );
    const api = createApiClient({ baseUrl: 'http://x', getAccessToken: async () => 'tok', fetch: fetchMock as unknown as typeof fetch });
    await expect(api.pickupSlots()).resolves.toMatchObject({ isOpen: true });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('http://x/api/pickup-slots');
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer tok');
  });

  it('turns API errors into ApiRequestError with the server code', async () => {
    const fetchMock = vi.fn(async () =>
      new Response(JSON.stringify({ error: { code: 'STORE_PAUSED', message: 'paused' } }), { status: 409 }),
    );
    const api = createApiClient({ baseUrl: '', fetch: fetchMock as unknown as typeof fetch });
    await expect(api.quote({ lines: [] })).rejects.toMatchObject({ status: 409, code: 'STORE_PAUSED' });
  });

  it('rejects malformed responses instead of trusting them', async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ totals: 'free' }), { status: 200 }));
    const api = createApiClient({ baseUrl: '', fetch: fetchMock as unknown as typeof fetch });
    await expect(api.quote({ lines: [] })).rejects.toBeInstanceOf(ApiRequestError);
  });

  it('reports network failures', async () => {
    const api = createApiClient({ baseUrl: '', fetch: (async () => { throw new TypeError('offline'); }) as unknown as typeof fetch });
    await expect(api.pickupSlots()).rejects.toMatchObject({ code: 'NETWORK' });
  });
});
