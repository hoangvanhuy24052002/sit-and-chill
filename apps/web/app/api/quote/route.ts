import { quoteRequestSchema } from '@sitchill/core';
import { ApiError, clientIp, handler, ok, parseBody } from '@/lib/api/http';
import { rateLimit } from '@/lib/api/rateLimit';
import { quote } from '@/lib/orders/service';

/** Server-side price quote for the cart (the only totals the UI shows). */
export const POST = handler(async (req: Request) => {
  if (!rateLimit(`quote:${clientIp(req)}`, 60, 60_000)) {
    throw new ApiError(429, 'RATE_LIMITED', 'Too many requests');
  }
  const body = await parseBody(req, quoteRequestSchema);
  return ok(await quote(body.lines));
});
