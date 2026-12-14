import { orderLookupSchema } from '@sitchill/core';
import { handler, ok, parseBody } from '@/lib/api/http';
import { simulatePayment } from '@/lib/orders/service';

/** Test-mode only (PAYMENTS_MODE=mock). Returns 404 otherwise. */
export const POST = handler(async (req: Request) => {
  const { orderId, token } = await parseBody(req, orderLookupSchema);
  return ok(await simulatePayment(orderId, token));
});
