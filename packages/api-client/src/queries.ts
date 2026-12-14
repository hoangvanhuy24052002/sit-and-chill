import type { SupabaseClient } from '@supabase/supabase-js';
import type { ItemOption, MenuCategory, MenuItem, StoreInfo, StoreSettings, TaxConfig } from '@sitchill/core';
import {
  mapCategory,
  mapItem,
  mapOptionGroup,
  mapSettings,
  mapStore,
  mapTaxConfig,
  type CategoryRow,
  type ItemRow,
  type OptionGroupRow,
  type SettingsRow,
  type StoreRow,
  type TaxCategoryRow,
  type TaxRateRow,
} from './mappers.ts';

/** The seeded Burnaby store. Override with NEXT_PUBLIC_STORE_ID / EXPO_PUBLIC_STORE_ID. */
export const DEFAULT_STORE_ID = '11111111-1111-4111-8111-111111111111';

// The app is typed through the mappers above, so the client's schema generic is left open.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnySupabaseClient = SupabaseClient<any, any, any>;

const CHOICE_FIELDS =
  'id, code, name_en, name_fr, name_vi, price_delta_cents, is_default, is_available, sort_order';
export const OPTION_GROUP_FIELDS = `id, code, name_en, name_fr, name_vi, selection_type, is_required, min_select, max_select, sort_order, option_group_choices (${CHOICE_FIELDS})`;
export const ITEM_FIELDS = `id, slug, category_id, name_vi, name_en, name_fr, description_en, description_fr, description_vi, price_regular_cents, price_large_cents, badges, allergens, caffeine, image_url, tax_category_code, is_visible, is_sold_out, sort_order, menu_item_option_groups (sort_order, default_choice_id, option_groups (${OPTION_GROUP_FIELDS}))`;

export class QueryError extends Error {
  constructor(
    message: string,
    public override readonly cause?: unknown,
  ) {
    super(message);
  }
}

function check<T>(result: { data: T | null; error: unknown }, what: string): T {
  if (result.error || result.data === null) {
    throw new QueryError(`Failed to load ${what}`, result.error);
  }
  return result.data;
}

/**
 * Menu grouped by category. With the anon key RLS hides invisible items; with a
 * staff session or the service role everything is returned.
 */
export async function fetchMenu(
  client: AnySupabaseClient,
  storeId = DEFAULT_STORE_ID,
): Promise<MenuCategory[]> {
  const result = await client
    .from('menu_categories')
    .select(`id, slug, name_en, name_fr, name_vi, sort_order, menu_items (${ITEM_FIELDS})`)
    .eq('store_id', storeId)
    .order('sort_order');
  const rows = check(result, 'menu') as unknown as CategoryRow[];
  return rows.map(mapCategory);
}

/** Specific items, including hidden ones when the client is privileged (server pricing). */
export async function fetchItemsByIds(
  client: AnySupabaseClient,
  ids: string[],
  storeId = DEFAULT_STORE_ID,
): Promise<MenuItem[]> {
  if (ids.length === 0) return [];
  const result = await client
    .from('menu_items')
    .select(ITEM_FIELDS)
    .eq('store_id', storeId)
    .in('id', [...new Set(ids)]);
  return (check(result, 'menu items') as unknown as ItemRow[]).map(mapItem);
}

export async function fetchItemBySlug(
  client: AnySupabaseClient,
  slug: string,
  storeId = DEFAULT_STORE_ID,
): Promise<MenuItem | null> {
  const result = await client
    .from('menu_items')
    .select(ITEM_FIELDS)
    .eq('store_id', storeId)
    .eq('slug', slug)
    .maybeSingle();
  if (result.error) throw new QueryError('Failed to load item', result.error);
  return result.data ? mapItem(result.data as unknown as ItemRow) : null;
}

/** All option groups of the store with their choices (staff menu editor). */
export async function fetchOptionGroups(
  client: AnySupabaseClient,
  storeId = DEFAULT_STORE_ID,
): Promise<ItemOption[]> {
  const result = await client
    .from('option_groups')
    .select(OPTION_GROUP_FIELDS)
    .eq('store_id', storeId)
    .order('sort_order');
  return (check(result, 'option groups') as unknown as OptionGroupRow[]).map((g) => mapOptionGroup(g, null));
}

export async function fetchTaxConfig(client: AnySupabaseClient): Promise<TaxConfig> {
  const [rates, categories] = await Promise.all([
    client.from('tax_rates').select('code, name, rate_bps, active, sort_order'),
    client.from('tax_categories').select('code, name, tax_category_rates (rate_code)'),
  ]);
  return mapTaxConfig(
    check(rates, 'tax rates') as TaxRateRow[],
    check(categories, 'tax categories') as unknown as TaxCategoryRow[],
  );
}

export async function fetchSettings(
  client: AnySupabaseClient,
  storeId = DEFAULT_STORE_ID,
): Promise<StoreSettings> {
  const result = await client
    .from('settings')
    .select(
      'uber_eats_url, online_ordering_paused, pause_message, pickup_lead_minutes, slot_interval_minutes',
    )
    .eq('store_id', storeId)
    .single();
  return mapSettings(check(result, 'settings') as SettingsRow);
}

export async function fetchStore(
  client: AnySupabaseClient,
  storeId = DEFAULT_STORE_ID,
): Promise<StoreInfo> {
  const result = await client
    .from('stores')
    .select(
      'id, name, address_line1, city, province, postal_code, country, phone, email, timezone, latitude, longitude, store_hours (weekday, opens, closes)',
    )
    .eq('id', storeId)
    .single();
  return mapStore(check(result, 'store') as unknown as StoreRow);
}

export interface OrderSummary {
  id: string;
  publicToken: string;
  status: string;
  pickupNumber: string | null;
  totalCents: number;
  createdAt: string;
  items: {
    menuItemId: string | null;
    nameVi: string;
    nameEn: string;
    nameFr: string;
    quantity: number;
    note: string | null;
    selections: { optionId: string; choiceId: string }[];
  }[];
}

/** Signed-in customer's own orders (RLS restricts to user_id = auth.uid()). */
export async function fetchMyOrders(client: AnySupabaseClient, limit = 20): Promise<OrderSummary[]> {
  const { data: auth } = await client.auth.getUser();
  if (!auth.user) return [];
  const result = await client
    .from('orders')
    .select(
      'id, public_token, status, pickup_number, total_cents, created_at, order_items (menu_item_id, name_vi, name_en, name_fr, quantity, note, selections)',
    )
    .eq('user_id', auth.user.id)
    .neq('status', 'pending_payment')
    .order('created_at', { ascending: false })
    .limit(limit);
  const rows = check(result, 'orders') as unknown as {
    id: string;
    public_token: string;
    status: string;
    pickup_number: string | null;
    total_cents: number;
    created_at: string;
    order_items: {
      menu_item_id: string | null;
      name_vi: string;
      name_en: string;
      name_fr: string;
      quantity: number;
      note: string | null;
      selections: { optionId: string; choiceId: string }[];
    }[];
  }[];
  return rows.map((r) => ({
    id: r.id,
    publicToken: r.public_token,
    status: r.status,
    pickupNumber: r.pickup_number,
    totalCents: r.total_cents,
    createdAt: r.created_at,
    items: r.order_items.map((i) => ({
      menuItemId: i.menu_item_id,
      nameVi: i.name_vi,
      nameEn: i.name_en,
      nameFr: i.name_fr,
      quantity: i.quantity,
      note: i.note,
      selections: i.selections,
    })),
  }));
}

export async function fetchMyStaffRole(
  client: AnySupabaseClient,
  storeId = DEFAULT_STORE_ID,
): Promise<'owner' | 'staff' | null> {
  const { data: auth } = await client.auth.getUser();
  if (!auth.user) return null;
  const { data } = await client
    .from('staff_roles')
    .select('role')
    .eq('user_id', auth.user.id)
    .eq('store_id', storeId)
    .maybeSingle();
  return (data?.role as 'owner' | 'staff' | undefined) ?? null;
}
