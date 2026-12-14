import { settingsUpdateSchema } from '@sitchill/core';
import { requireStaff } from '@/lib/api/auth';
import { handler, ok, parseBody } from '@/lib/api/http';
import { invalidatePublicData } from '@/lib/data';
import { publicEnv } from '@/lib/publicEnv';
import { createAdminClient } from '@/lib/supabase/admin';

/** Owner: everything. Staff: may only pause/resume online ordering. */
export const PUT = handler(async (req: Request) => {
  const { role } = await requireStaff(req);
  const s = await parseBody(req, settingsUpdateSchema);
  const row: Record<string, unknown> = {
    online_ordering_paused: s.onlineOrderingPaused,
    pause_message: s.pauseMessage,
  };
  if (role === 'owner') {
    row.uber_eats_url = s.uberEatsUrl;
    row.pickup_lead_minutes = s.pickupLeadMinutes;
    row.slot_interval_minutes = s.slotIntervalMinutes;
  }
  const { error } = await createAdminClient().from('settings').update(row).eq('store_id', publicEnv.storeId);
  if (error) throw error;
  invalidatePublicData();
  return ok({ saved: true, appliedAs: role });
});
