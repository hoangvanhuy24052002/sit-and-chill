import { ALLERGENS, BADGES, CAFFEINE_LEVELS, OPTION_CODES, type CaffeineLevel } from '@sitchill/core';
import type {
  DayHours,
  ItemOption,
  MenuCategory,
  MenuItem,
  OptionChoice,
  StoreInfo,
  StoreSettings,
  TaxConfig,
} from '@sitchill/core';

/* Row shapes returned by the select() strings in queries.ts. */

export interface ChoiceRow {
  id: string;
  code: string;
  name_en: string;
  name_fr: string;
  name_vi: string;
  price_delta_cents: number;
  is_default: boolean;
  is_available: boolean;
  sort_order: number;
}

export interface OptionGroupRow {
  id: string;
  code: string;
  name_en: string;
  name_fr: string;
  name_vi: string;
  selection_type: 'single' | 'multiple';
  is_required: boolean;
  min_select: number;
  max_select: number;
  sort_order: number;
  option_group_choices: ChoiceRow[];
}

/** A row of menu_item_option_groups with its group embedded. */
export interface ItemOptionLinkRow {
  sort_order: number;
  default_choice_id: string | null;
  option_groups: OptionGroupRow | null;
}

export interface ItemRow {
  id: string;
  slug: string;
  category_id: string;
  name_vi: string;
  name_en: string;
  name_fr: string;
  description_en: string;
  description_fr: string;
  description_vi: string;
  price_regular_cents: number;
  price_large_cents: number | null;
  badges: string[];
  allergens: string[];
  caffeine: string;
  image_url: string | null;
  tax_category_code: string;
  is_visible: boolean;
  is_sold_out: boolean;
  sort_order: number;
  menu_item_option_groups: ItemOptionLinkRow[];
}

export interface CategoryRow {
  id: string;
  slug: string;
  name_en: string;
  name_fr: string;
  name_vi: string;
  sort_order: number;
  menu_items: ItemRow[];
}

const bySort = <T extends { sort_order: number }>(a: T, b: T) => a.sort_order - b.sort_order;

export function mapChoice(row: ChoiceRow): OptionChoice {
  return {
    id: row.id,
    code: row.code,
    name: { en: row.name_en, fr: row.name_fr, vi: row.name_vi },
    priceDeltaCents: row.price_delta_cents,
    isDefault: row.is_default,
    isAvailable: row.is_available,
    sortOrder: row.sort_order,
  };
}

/** An option group as offered on one item (its own default, size prices). */
export function mapOptionGroup(
  row: OptionGroupRow,
  link: { sortOrder: number; defaultChoiceId: string | null } | null,
  item?: { priceRegularCents: number; priceLargeCents: number | null },
): ItemOption {
  const choices = [...(row.option_group_choices ?? [])].sort(bySort).map(mapChoice);
  const hasOverride = link?.defaultChoiceId != null && choices.some((c) => c.id === link.defaultChoiceId);
  return {
    id: row.id,
    code: row.code,
    name: { en: row.name_en, fr: row.name_fr, vi: row.name_vi },
    selectionType: row.selection_type,
    isRequired: row.is_required,
    minSelect: row.min_select,
    maxSelect: row.max_select,
    sortOrder: link?.sortOrder ?? row.sort_order,
    choices: choices.map((c) => ({
      ...c,
      isDefault: hasOverride ? c.id === link?.defaultChoiceId : c.isDefault,
      // Size prices come from the item: Large costs the difference.
      priceDeltaCents:
        row.code === OPTION_CODES.size && item
          ? c.code === 'large'
            ? (item.priceLargeCents ?? item.priceRegularCents) - item.priceRegularCents
            : 0
          : c.priceDeltaCents,
    })),
  };
}

const asList = <T extends string>(values: string[], allowed: readonly T[]): T[] =>
  values.filter((v): v is T => (allowed as readonly string[]).includes(v));

export function mapItem(row: ItemRow): MenuItem {
  const prices = { priceRegularCents: row.price_regular_cents, priceLargeCents: row.price_large_cents };
  const options = [...(row.menu_item_option_groups ?? [])]
    .filter((l): l is ItemOptionLinkRow & { option_groups: OptionGroupRow } => l.option_groups !== null)
    // The size group only applies to items with a large price.
    .filter((l) => l.option_groups.code !== OPTION_CODES.size || row.price_large_cents !== null)
    .map((l) => mapOptionGroup(l.option_groups, { sortOrder: l.sort_order, defaultChoiceId: l.default_choice_id }, prices))
    .sort((a, b) => a.sortOrder - b.sortOrder);
  return {
    id: row.id,
    slug: row.slug,
    categoryId: row.category_id,
    nameVi: row.name_vi,
    nameEn: row.name_en,
    nameFr: row.name_fr,
    description: { en: row.description_en, fr: row.description_fr, vi: row.description_vi },
    ...prices,
    badges: asList(row.badges ?? [], BADGES),
    allergens: asList(row.allergens ?? [], ALLERGENS),
    caffeine: (CAFFEINE_LEVELS as readonly string[]).includes(row.caffeine) ? (row.caffeine as CaffeineLevel) : 'none',
    imageUrl: row.image_url,
    taxCategoryCode: row.tax_category_code,
    isVisible: row.is_visible,
    isSoldOut: row.is_sold_out,
    sortOrder: row.sort_order,
    options,
  };
}

export function mapCategory(row: CategoryRow): MenuCategory {
  return {
    id: row.id,
    slug: row.slug,
    name: { en: row.name_en, fr: row.name_fr, vi: row.name_vi },
    sortOrder: row.sort_order,
    items: [...(row.menu_items ?? [])].sort(bySort).map(mapItem),
  };
}

export interface TaxRateRow {
  code: string;
  name: string;
  rate_bps: number;
  active: boolean;
  sort_order: number;
}
export interface TaxCategoryRow {
  code: string;
  name: string;
  tax_category_rates: { rate_code: string }[];
}

export function mapTaxConfig(rates: TaxRateRow[], categories: TaxCategoryRow[]): TaxConfig {
  return {
    rates: [...rates].sort(bySort).map((r) => ({
      code: r.code,
      name: r.name,
      rateBps: r.rate_bps,
      active: r.active,
    })),
    categories: categories.map((c) => ({
      code: c.code,
      name: c.name,
      rateCodes: c.tax_category_rates.map((r) => r.rate_code),
    })),
  };
}

export interface SettingsRow {
  uber_eats_url: string;
  online_ordering_paused: boolean;
  pause_message: string;
  pickup_lead_minutes: number;
  slot_interval_minutes: number;
}

export function mapSettings(row: SettingsRow): StoreSettings {
  return {
    uberEatsUrl: row.uber_eats_url,
    onlineOrderingPaused: row.online_ordering_paused,
    pauseMessage: row.pause_message,
    pickupLeadMinutes: row.pickup_lead_minutes,
    slotIntervalMinutes: row.slot_interval_minutes,
  };
}

export interface StoreRow {
  id: string;
  name: string;
  address_line1: string;
  city: string;
  province: string;
  postal_code: string;
  country: string;
  phone: string;
  email: string;
  timezone: string;
  latitude: number | null;
  longitude: number | null;
  store_hours: { weekday: number; opens: string; closes: string }[];
}

/** Postgres `time` comes back as "HH:mm:ss". */
const hhmm = (t: string) => t.slice(0, 5);

export function mapHours(rows: StoreRow['store_hours']): DayHours[] {
  return [...rows]
    .sort((a, b) => a.weekday - b.weekday)
    .map((h) => ({ weekday: h.weekday, opens: hhmm(h.opens), closes: hhmm(h.closes) }));
}

export function mapStore(row: StoreRow): StoreInfo {
  return {
    id: row.id,
    name: row.name,
    addressLine1: row.address_line1,
    city: row.city,
    province: row.province,
    postalCode: row.postal_code,
    country: row.country,
    phone: row.phone,
    email: row.email,
    timezone: row.timezone,
    latitude: row.latitude,
    longitude: row.longitude,
    hours: mapHours(row.store_hours ?? []),
  };
}
