import type { ItemOption, MenuItem } from '../src/index.ts';

let n = 0;
/** Deterministic fake UUIDs for fixtures. */
export const id = (): string => `00000000-0000-4000-8000-${String(++n).padStart(12, '0')}`;

const t = (en: string, fr = en, vi = en) => ({ en, fr, vi });

function option(
  code: string,
  selectionType: 'single' | 'multiple',
  isRequired: boolean,
  choices: [string, number, boolean?][],
  maxSelect = 1,
  sortOrder = 0,
): ItemOption {
  return {
    id: id(),
    code,
    name: t(code),
    selectionType,
    isRequired,
    minSelect: isRequired ? 1 : 0,
    maxSelect,
    sortOrder,
    choices: choices.map(([code, delta, isDefault = false], i) => ({
      id: id(),
      code,
      name: t(code),
      priceDeltaCents: delta,
      isDefault,
      isAvailable: true,
      sortOrder: i,
    })),
  };
}

export function makeCoffee(overrides: Partial<MenuItem> = {}): MenuItem {
  return {
    id: id(),
    slug: 'ca-phe-sua-da',
    categoryId: id(),
    nameVi: 'Cà Phê Sữa Đá',
    nameEn: 'Iced Coffee with Condensed Milk',
    nameFr: 'Café glacé au lait concentré',
    description: t(''),
    priceRegularCents: 575,
    priceLargeCents: 675,
    badges: ['best_seller'],
    allergens: ['dairy'],
    caffeine: 'high',
    imageUrl: null,
    taxCategoryCode: 'GST_ONLY',
    isVisible: true,
    isSoldOut: false,
    sortOrder: 0,
    options: [
      // Mirrors supabase/seeds/menu.sql (size delta = large − regular price).
      option('size', 'single', true, [['regular', 0, true], ['large', 100]], 1, 1),
      option('temperature', 'single', true, [['iced', 0, true], ['hot', 0]], 1, 2),
      option('sweetness', 'single', true, [['0', 0], ['25', 0], ['50', 0], ['75', 0], ['100', 0, true]], 1, 3),
      option('ice', 'single', true, [['less', 0], ['normal', 0, true], ['extra', 0]], 1, 4),
      option('milk', 'single', false, [['condensed', 0, true], ['fresh', 0], ['oat', 75], ['coconut', 75]], 1, 5),
      option('extra_shot', 'multiple', false, [['shot', 125]], 1, 6),
      option(
        'toppings',
        'multiple',
        false,
        [['tapioca', 85], ['grass_jelly', 85], ['coconut_jelly', 85], ['lychee_jelly', 85], ['cream_foam', 85], ['flan', 85]],
        3,
        7,
      ),
    ],
    ...overrides,
  };
}

export function makeSoda(overrides: Partial<MenuItem> = {}): MenuItem {
  return {
    ...makeCoffee(),
    id: id(),
    slug: 'soda-chanh',
    nameVi: 'Soda Chanh',
    nameEn: 'Lime Soda',
    nameFr: 'Soda à la lime',
    priceRegularCents: 500,
    priceLargeCents: null,
    badges: ['vegan'],
    allergens: [],
    caffeine: 'none',
    taxCategoryCode: 'GST_PST',
    options: [],
    ...overrides,
  };
}

export const optionByCode = (item: MenuItem, code: string): ItemOption => {
  const o = item.options.find((x) => x.code === code);
  if (!o) throw new Error(`no option ${code}`);
  return o;
};

export const choiceId = (item: MenuItem, optionCode: string, choiceCode: string): string => {
  const c = optionByCode(item, optionCode).choices.find((x) => x.code === choiceCode);
  if (!c) throw new Error(`no choice ${choiceCode}`);
  return c.id;
};
