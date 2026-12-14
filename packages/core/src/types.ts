export const LOCALES = ['en', 'fr', 'vi'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (LOCALES as readonly string[]).includes(value);
}

export interface LocalizedText {
  en: string;
  fr: string;
  vi: string;
}

export const STORE_TIME_ZONE = 'America/Vancouver';
export const CURRENCY = 'CAD';

/** A tax (e.g. GST 5%) with its rate in basis points (500 = 5.00%). */
export interface TaxRate {
  code: string;
  name: string;
  rateBps: number;
  active: boolean;
}

/** A tax category (e.g. "prepared_food_beverage") and the tax codes that apply to it. */
export interface TaxCategory {
  code: string;
  name: string;
  rateCodes: string[];
}

export interface TaxConfig {
  rates: TaxRate[];
  categories: TaxCategory[];
}

export type SelectionType = 'single' | 'multiple';

/** Sticker badges shown on menu cards. */
export const BADGES = ['best_seller', 'must_try', 'vegan'] as const;
export type Badge = (typeof BADGES)[number];

export const ALLERGENS = ['dairy', 'egg', 'gluten', 'soy', 'nuts'] as const;
export type Allergen = (typeof ALLERGENS)[number];

export const CAFFEINE_LEVELS = ['none', 'low', 'medium', 'high'] as const;
export type CaffeineLevel = (typeof CAFFEINE_LEVELS)[number];

/** BC tax categories: GST 5% on everything, PST 7% only on GST_PST items (sodas). */
export const TAX_CATEGORY_CODES = ['GST_ONLY', 'GST_PST'] as const;
export type TaxCategoryCode = (typeof TAX_CATEGORY_CODES)[number];

export interface OptionChoice {
  id: string;
  code: string;
  name: LocalizedText;
  priceDeltaCents: number;
  isDefault: boolean;
  isAvailable: boolean;
  sortOrder: number;
}

export interface ItemOption {
  id: string;
  code: string;
  name: LocalizedText;
  selectionType: SelectionType;
  isRequired: boolean;
  minSelect: number;
  maxSelect: number;
  sortOrder: number;
  choices: OptionChoice[];
}

export interface MenuItem {
  id: string;
  slug: string;
  categoryId: string;
  nameVi: string;
  nameEn: string;
  nameFr: string;
  description: LocalizedText;
  /** Regular (16oz) or single-size price. */
  priceRegularCents: number;
  /** Large (22oz) price; null for single-size items. Exposed as the "size" option. */
  priceLargeCents: number | null;
  badges: Badge[];
  allergens: Allergen[];
  caffeine: CaffeineLevel;
  imageUrl: string | null;
  taxCategoryCode: string;
  isVisible: boolean;
  isSoldOut: boolean;
  sortOrder: number;
  options: ItemOption[];
}

export interface MenuCategory {
  id: string;
  slug: string;
  name: LocalizedText;
  sortOrder: number;
  items: MenuItem[];
}

export const ORDER_STATUSES = [
  'pending_payment',
  'received',
  'preparing',
  'ready',
  'picked_up',
  'cancelled',
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export type PickupType = 'asap' | 'scheduled';

export interface DayHours {
  /** 0 = Sunday … 6 = Saturday (store local time). */
  weekday: number;
  /** "HH:mm", 24h, store local time. */
  opens: string;
  closes: string;
}

export interface StoreSettings {
  uberEatsUrl: string;
  onlineOrderingPaused: boolean;
  pauseMessage: string;
  pickupLeadMinutes: number;
  slotIntervalMinutes: number;
}

export interface StoreInfo {
  id: string;
  name: string;
  addressLine1: string;
  city: string;
  province: string;
  postalCode: string;
  country: string;
  phone: string;
  email: string;
  timezone: string;
  latitude: number | null;
  longitude: number | null;
  hours: DayHours[];
}

export type StaffRole = 'owner' | 'staff';
