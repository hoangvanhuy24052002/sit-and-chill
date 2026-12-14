import 'server-only';
import type { MenuItemCreate, MenuItemPatch } from '@sitchill/core';
import { createAdminClient } from '../supabase/admin';
import { publicEnv } from '../publicEnv';
import { ApiError } from './http';

type Admin = ReturnType<typeof createAdminClient>;

export function itemPatchToRow(p: Partial<MenuItemPatch>): Record<string, unknown> {
  const map: Record<string, string> = {
    categoryId: 'category_id',
    nameVi: 'name_vi',
    nameEn: 'name_en',
    nameFr: 'name_fr',
    descriptionEn: 'description_en',
    descriptionFr: 'description_fr',
    descriptionVi: 'description_vi',
    basePriceCents: 'base_price_cents',
    imageUrl: 'image_url',
    taxCategoryCode: 'tax_category_code',
    isVisible: 'is_visible',
    isSoldOut: 'is_sold_out',
    sortOrder: 'sort_order',
  };
  const row: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(p)) {
    const column = map[key];
    if (column && value !== undefined) row[column] = key === 'imageUrl' && value === '' ? null : value;
  }
  return row;
}

/** Copies the option set (with choices) of one item onto another. */
async function copyOptions(admin: Admin, fromItemId: string, toItemId: string) {
  const { data: options, error } = await admin
    .from('item_options')
    .select('code, name_en, name_fr, name_vi, selection_type, is_required, min_select, max_select, sort_order, option_choices (code, name_en, name_fr, name_vi, price_delta_cents, is_default, is_available, sort_order)')
    .eq('item_id', fromItemId);
  if (error) throw error;
  for (const option of options ?? []) {
    const { option_choices: choices, ...rest } = option as typeof option & { option_choices: Record<string, unknown>[] };
    const { data: created, error: insertError } = await admin
      .from('item_options')
      .insert({ ...rest, item_id: toItemId })
      .select('id')
      .single();
    if (insertError) throw insertError;
    if (choices.length > 0) {
      const { error: choiceError } = await admin
        .from('option_choices')
        .insert(choices.map((c) => ({ ...c, option_id: created.id })));
      if (choiceError) throw choiceError;
    }
  }
}

export async function createMenuItem(input: MenuItemCreate) {
  const admin = createAdminClient();
  const { copyOptionsFromItemId, slug, ...rest } = input;
  const { data, error } = await admin
    .from('menu_items')
    .insert({ ...itemPatchToRow(rest), slug, store_id: publicEnv.storeId })
    .select('id')
    .single();
  if (error) {
    if (error.code === '23505') throw new ApiError(409, 'SLUG_TAKEN', 'An item with this slug already exists');
    if (error.code === '23503') throw new ApiError(422, 'VALIDATION', 'Unknown category or tax category');
    throw error;
  }
  if (copyOptionsFromItemId) await copyOptions(admin, copyOptionsFromItemId, data.id as string);
  return { id: data.id as string };
}
