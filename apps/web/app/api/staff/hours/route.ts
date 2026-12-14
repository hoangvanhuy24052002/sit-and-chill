import { storeHoursSchema } from '@sitchill/core';
import { requireStaff } from '@/lib/api/auth';
import { handler, ok, parseBody } from '@/lib/api/http';
import { invalidatePublicData } from '@/lib/data';
import { publicEnv } from '@/lib/publicEnv';
import { createAdminClient } from '@/lib/supabase/admin';

export const PUT = handler(async (req: Request) => {
  await requireStaff(req, ['owner']);
  const hours = await parseBody(req, storeHoursSchema);
  const admin = createAdminClient();
  const { error: delError } = await admin.from('store_hours').delete().eq('store_id', publicEnv.storeId);
  if (delError) throw delError;
  if (hours.length > 0) {
    const { error } = await admin
      .from('store_hours')
      .insert(hours.map((h) => ({ store_id: publicEnv.storeId, weekday: h.weekday, opens: h.opens, closes: h.closes })));
    if (error) throw error;
  }
  invalidatePublicData();
  return ok({ saved: true });
});
