import { checkoutRequestSchema } from '@sitchill/core';
import { getRequestUser } from '@/lib/api/auth';
import { ApiError, clientIp, handler, ok, parseBody } from '@/lib/api/http';
import { rateLimit } from '@/lib/api/rateLimit';
import { createCheckout } from '@/lib/orders/service';

export const POST = handler(async (req: Request) => {
  if (!rateLimit(`checkout:${clientIp(req)}`, 10, 60_000)) {
    throw new ApiError(429, 'RATE_LIMITED', 'Too many requests');
  }
  const body = await parseBody(req, checkoutRequestSchema);
  const caller = await getRequestUser(req);
  return ok(await createCheckout(body, caller?.user ?? null), { status: 201 });
});
