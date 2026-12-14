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
): ItemOption {
  return {
    id: id(),
    code,
    name: t(code),
    selectionType,
    isRequired,
    minSelect: isRequired ? 1 : 0,
    maxSelect,
    sortOrder: 0,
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
    basePriceCents: 575,
    imageUrl: null,
    taxCategoryCode: 'prepared_food_beverage',
    isVisible: true,
    isSoldOut: false,
    sortOrder: 0,
    options: [
      option('size', 'single', true, [['regular', 0, true], ['large', 100]]),
      option('temperature', 'single', true, [['iced', 0, true], ['hot', 0]]),
      option('sweetness', 'single', true, [['0', 0], ['50', 0], ['100', 0, true]]),
      option('milk', 'single', true, [['condensed', 0, true], ['oat', 75], ['coconut', 75]]),
      option('extra_shot', 'single', false, [['extra_shot', 125]]),
      option('toppings', 'multiple', false, [['grass_jelly', 75], ['salted_cream', 100], ['coconut_jelly', 75]], 2),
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
    basePriceCents: 495,
    taxCategoryCode: 'pst_taxable',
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
