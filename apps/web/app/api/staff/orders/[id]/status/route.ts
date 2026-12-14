import { staffStatusUpdateSchema, uuidSchema } from '@sitchill/core';
import { requireStaff } from '@/lib/api/auth';
import { ApiError, handler, ok, parseBody } from '@/lib/api/http';

export const POST = handler(async (req: Request, ctx: { params: Promise<{ id: string }> }) => {
  const { client } = await requireStaff(req);
  const id = uuidSchema.safeParse((await ctx.params).id);
  if (!id.success) throw new ApiError(404, 'NOT_FOUND', 'Order not found');
  const { status } = await parseBody(req, staffStatusUpdateSchema);

  // Runs with the staff member's JWT: the function re-checks the role and the
  // trigger validates the transition and records who made it.
  const { data, error } = await client.rpc('set_order_status', { p_order_id: id.data, p_status: status });
  if (error) {
    if (error.code === '22023') throw new ApiError(409, 'INVALID_TRANSITION', error.message);
    if (error.code === '42501') throw new ApiError(403, 'FORBIDDEN', 'Not allowed');
    if (error.code === 'P0002') throw new ApiError(404, 'NOT_FOUND', 'Order not found');
    throw error;
  }
  const row = data as { id: string; status: string };
  return ok({ id: row.id, status: row.status });
});
