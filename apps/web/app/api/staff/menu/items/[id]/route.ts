import { menuItemPatchSchema, uuidSchema } from '@sitchill/core';
import { requireStaff } from '@/lib/api/auth';
import { ApiError, handler, ok, parseBody } from '@/lib/api/http';
import { invalidatePublicData } from '@/lib/data';
import { updateMenuItem } from '@/lib/api/staffMenu';

export const PATCH = handler(async (req: Request, ctx: { params: Promise<{ id: string }> }) => {
  const { role } = await requireStaff(req);
  const id = uuidSchema.safeParse((await ctx.params).id);
  if (!id.success) throw new ApiError(404, 'NOT_FOUND', 'Item not found');
  const patch = await parseBody(req, menuItemPatchSchema);
  if (patch.taxCategoryCode !== undefined && role !== 'owner') {
    throw new ApiError(403, 'OWNER_ONLY', 'Only the owner can change tax categories');
  }
  const updated = await updateMenuItem(id.data, patch);
  invalidatePublicData();
  return ok(updated);
});
