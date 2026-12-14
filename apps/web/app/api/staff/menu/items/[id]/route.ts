import { menuItemPatchSchema, uuidSchema } from '@sitchill/core';
import { requireStaff } from '@/lib/api/auth';
import { ApiError, handler, ok, parseBody } from '@/lib/api/http';
import { itemPatchToRow } from '@/lib/api/staffMenu';
import { publicEnv } from '@/lib/publicEnv';
import { createAdminClient } from '@/lib/supabase/admin';

export const PATCH = handler(async (req: Request, ctx: { params: Promise<{ id: string }> }) => {
  const { role } = await requireStaff(req);
  const id = uuidSchema.safeParse((await ctx.params).id);
  if (!id.success) throw new ApiError(404, 'NOT_FOUND', 'Item not found');
  const patch = await parseBody(req, menuItemPatchSchema);
  if (patch.taxCategoryCode !== undefined && role !== 'owner') {
    throw new ApiError(403, 'OWNER_ONLY', 'Only the owner can change tax categories');
  }
  const { data, error } = await createAdminClient()
    .from('menu_items')
    .update(itemPatchToRow(patch))
    .eq('id', id.data)
    .eq('store_id', publicEnv.storeId)
    .select('id')
    .maybeSingle();
  if (error?.code === '23503') throw new ApiError(422, 'VALIDATION', 'Unknown category or tax category');
  if (error) throw error;
  if (!data) throw new ApiError(404, 'NOT_FOUND', 'Item not found');
  return ok({ id: data.id });
});
