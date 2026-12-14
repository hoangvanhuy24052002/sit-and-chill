import { choiceCreateSchema } from '@sitchill/core';
import { requireStaff } from '@/lib/api/auth';
import { ApiError, handler, ok, parseBody } from '@/lib/api/http';
import { invalidatePublicData } from '@/lib/data';
import { createAdminClient } from '@/lib/supabase/admin';

export const POST = handler(async (req: Request) => {
  await requireStaff(req);
  const c = await parseBody(req, choiceCreateSchema);
  const { data, error } = await createAdminClient()
    .from('option_group_choices')
    .insert({
      group_id: c.optionId,
      code: c.code,
      name_en: c.nameEn,
      name_fr: c.nameFr,
      name_vi: c.nameVi,
      price_delta_cents: c.priceDeltaCents,
      sort_order: 100,
    })
    .select('id')
    .single();
  if (error?.code === '23505') throw new ApiError(409, 'CODE_TAKEN', 'This choice already exists');
  if (error?.code === '23503') throw new ApiError(404, 'NOT_FOUND', 'Option group not found');
  if (error) throw error;
  invalidatePublicData();
  return ok({ id: data.id }, { status: 201 });
});
