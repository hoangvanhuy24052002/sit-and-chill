import { choicePatchSchema, uuidSchema } from '@sitchill/core';
import { requireStaff } from '@/lib/api/auth';
import { ApiError, handler, ok, parseBody } from '@/lib/api/http';
import { invalidatePublicData } from '@/lib/data';
import { createAdminClient } from '@/lib/supabase/admin';

export const PATCH = handler(async (req: Request, ctx: { params: Promise<{ id: string }> }) => {
  await requireStaff(req);
  const id = uuidSchema.safeParse((await ctx.params).id);
  if (!id.success) throw new ApiError(404, 'NOT_FOUND', 'Choice not found');
  const p = await parseBody(req, choicePatchSchema);
  const row: Record<string, unknown> = {};
  if (p.priceDeltaCents !== undefined) row.price_delta_cents = p.priceDeltaCents;
  if (p.isAvailable !== undefined) row.is_available = p.isAvailable;
  if (p.isDefault !== undefined) row.is_default = p.isDefault;
  if (p.nameEn !== undefined) row.name_en = p.nameEn;
  if (p.nameFr !== undefined) row.name_fr = p.nameFr;
  if (p.nameVi !== undefined) row.name_vi = p.nameVi;
  const { data, error } = await createAdminClient()
    .from('option_group_choices')
    .update(row)
    .eq('id', id.data)
    .select('id')
    .maybeSingle();
  if (error) throw error;
  if (!data) throw new ApiError(404, 'NOT_FOUND', 'Choice not found');
  invalidatePublicData();
  return ok({ id: data.id });
});
