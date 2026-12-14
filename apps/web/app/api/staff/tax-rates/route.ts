import { taxRatesUpdateSchema } from '@sitchill/core';
import { requireStaff } from '@/lib/api/auth';
import { handler, ok, parseBody } from '@/lib/api/http';
import { invalidatePublicData } from '@/lib/data';
import { createAdminClient } from '@/lib/supabase/admin';

/** Owner only. New rates apply to new orders; past orders keep their snapshot. */
export const PUT = handler(async (req: Request) => {
  await requireStaff(req, ['owner']);
  const rates = await parseBody(req, taxRatesUpdateSchema);
  const admin = createAdminClient();
  for (const r of rates) {
    const { error } = await admin.from('tax_rates').update({ rate_bps: r.rateBps }).eq('code', r.code);
    if (error) throw error;
  }
  invalidatePublicData();
  return ok({ saved: true });
});
