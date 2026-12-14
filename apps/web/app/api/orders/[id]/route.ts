import { orderLookupSchema } from '@sitchill/core';
import { ApiError, handler, ok } from '@/lib/api/http';
import { getOrderForCustomer } from '@/lib/orders/service';

export const GET = handler(async (req: Request, ctx: { params: Promise<{ id: string }> }) => {
  const { id } = await ctx.params;
  const token = new URL(req.url).searchParams.get('token');
  const parsed = orderLookupSchema.safeParse({ orderId: id, token });
  if (!parsed.success) throw new ApiError(404, 'NOT_FOUND', 'Order not found');
  return ok(await getOrderForCustomer(parsed.data.orderId, parsed.data.token));
});
