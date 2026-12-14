import 'server-only';
import { OPTION_CODES, type MenuItemCreate, type MenuItemPatch } from '@sitchill/core';
import { createAdminClient } from '../supabase/admin';
import { publicEnv } from '../publicEnv';
import { ApiError } from './http';

type Admin = ReturnType<typeof createAdminClient>;

const COLUMNS: Record<string, string> = {
  categoryId: 'category_id',
  nameVi: 'name_vi',
  nameEn: 'name_en',
  nameFr: 'name_fr',
  descriptionEn: 'description_en',
  descriptionFr: 'description_fr',
  descriptionVi: 'description_vi',
  priceRegularCents: 'price_regular_cents',
  priceLargeCents: 'price_large_cents',
  badges: 'badges',
  allergens: 'allergens',
  caffeine: 'caffeine',
  imageUrl: 'image_url',
  taxCategoryCode: 'tax_category_code',
  isVisible: 'is_visible',
  isSoldOut: 'is_sold_out',
  sortOrder: 'sort_order',
};

/** Maps only the fields that were sent (PATCH never resets anything else). */
export function itemPatchToRow(p: Partial<MenuItemPatch>): Record<string, unknown> {
  const row: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(p)) {
    const column = COLUMNS[key];
    if (column && value !== undefined) row[column] = key === 'imageUrl' && value === '' ? null : value;
  }
  return row;
}

/** Translates database constraint errors into friendly API errors. */
export function menuDbError(error: { code?: string; message?: string }): never {
  if (error.code === '23505') throw new ApiError(409, 'SLUG_TAKEN', 'An item with this slug already exists');
  if (error.code === '23503') throw new ApiError(422, 'VALIDATION', 'Unknown category, tax category or option group');
  if (error.code === '23514') throw new ApiError(422, 'VALIDATION', 'Large price must be at least the regular price');
  throw error;
}

/**
 * Keeps the item's option-group links in step:
 *  - `optionGroupIds` (when sent) replaces the non-size groups, keeping per-item
 *    defaults of groups that stay;
 *  - the shared "size" group is linked exactly when the item has a large price.
 */
export async function syncOptionLinks(admin: Admin, itemId: string, optionGroupIds?: string[]) {
  const { data: groups, error } = await admin
    .from('option_groups')
    .select('id, code, sort_order')
    .eq('store_id', publicEnv.storeId);
  if (error) throw error;
  const size = groups.find((g) => g.code === OPTION_CODES.size);

  if (optionGroupIds) {
    const allowed = new Set(groups.filter((g) => g.code !== OPTION_CODES.size).map((g) => g.id));
    const wanted = [...new Set(optionGroupIds)].filter((id) => allowed.has(id));
    if (wanted.length !== new Set(optionGroupIds).size) {
      throw new ApiError(422, 'VALIDATION', 'Unknown option group');
    }
    const { data: links, error: linkError } = await admin
      .from('menu_item_option_groups')
      .select('group_id')
      .eq('item_id', itemId);
    if (linkError) throw linkError;
    const current = new Set(links.map((l) => l.group_id).filter((id) => id !== size?.id));
    const remove = [...current].filter((id) => !wanted.includes(id));
    const add = wanted.filter((id) => !current.has(id));
    if (remove.length > 0) {
      const { error: delError } = await admin
        .from('menu_item_option_groups')
        .delete()
        .eq('item_id', itemId)
        .in('group_id', remove);
      if (delError) throw delError;
    }
    if (add.length > 0) {
      const { error: insError } = await admin.from('menu_item_option_groups').insert(
        add.map((groupId) => ({
          item_id: itemId,
          group_id: groupId,
          sort_order: groups.find((g) => g.id === groupId)?.sort_order ?? 0,
        })),
      );
      if (insError) throw insError;
    }
  }

  if (size) {
    const { data: item, error: itemError } = await admin
      .from('menu_items')
      .select('price_large_cents')
      .eq('id', itemId)
      .single();
    if (itemError) throw itemError;
    if (item.price_large_cents !== null) {
      const { error: upError } = await admin
        .from('menu_item_option_groups')
        .upsert({ item_id: itemId, group_id: size.id, sort_order: 0 }, { onConflict: 'item_id,group_id', ignoreDuplicates: true });
      if (upError) throw upError;
    } else {
      const { error: delError } = await admin
        .from('menu_item_option_groups')
        .delete()
        .eq('item_id', itemId)
        .eq('group_id', size.id);
      if (delError) throw delError;
    }
  }
}

export async function createMenuItem(input: MenuItemCreate) {
  const admin = createAdminClient();
  const { optionGroupIds, slug, ...rest } = input;
  const { data, error } = await admin
    .from('menu_items')
    .insert({ ...itemPatchToRow(rest), slug, store_id: publicEnv.storeId })
    .select('id')
    .single();
  if (error) menuDbError(error);
  await syncOptionLinks(admin, data.id as string, optionGroupIds);
  return { id: data.id as string };
}

export async function updateMenuItem(id: string, patch: MenuItemPatch) {
  const admin = createAdminClient();
  const { optionGroupIds, ...rest } = patch;
  const row = itemPatchToRow(rest);
  if (Object.keys(row).length > 0) {
    const { data, error } = await admin
      .from('menu_items')
      .update(row)
      .eq('id', id)
      .eq('store_id', publicEnv.storeId)
      .select('id')
      .maybeSingle();
    if (error) menuDbError(error);
    if (!data) throw new ApiError(404, 'NOT_FOUND', 'Item not found');
  } else {
    const { data } = await admin.from('menu_items').select('id').eq('id', id).eq('store_id', publicEnv.storeId).maybeSingle();
    if (!data) throw new ApiError(404, 'NOT_FOUND', 'Item not found');
  }
  if (optionGroupIds !== undefined || 'priceLargeCents' in rest) await syncOptionLinks(admin, id, optionGroupIds);
  return { id };
}
