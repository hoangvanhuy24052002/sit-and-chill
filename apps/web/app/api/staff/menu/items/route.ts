import { menuItemCreateSchema } from '@sitchill/core';
import { requireStaff } from '@/lib/api/auth';
import { ApiError, handler, ok, parseBody } from '@/lib/api/http';
import { createMenuItem } from '@/lib/api/staffMenu';

export const POST = handler(async (req: Request) => {
  const { role } = await requireStaff(req);
  const body = await parseBody(req, menuItemCreateSchema);
  // Tax category is owner-only; staff-created items default to GST only.
  if (role !== 'owner' && body.taxCategoryCode !== 'GST_ONLY') {
    throw new ApiError(403, 'OWNER_ONLY', 'Only the owner can change tax categories');
  }
  return ok(await createMenuItem(body), { status: 201 });
});
