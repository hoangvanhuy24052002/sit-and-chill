import {
  apiErrorSchema,
  checkoutResponseSchema,
  orderViewSchema,
  pickupSlotsResponseSchema,
  quoteResponseSchema,
  type CheckoutRequest,
  type CheckoutResponse,
  type OrderStatus,
  type OrderView,
  type PickupSlotsResponse,
  type QuoteRequest,
  type QuoteResponse,
} from '@sitchill/core';
import { z } from 'zod';

export class ApiRequestError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = 'ApiRequestError';
  }
}

export interface ApiClientOptions {
  /** e.g. "http://localhost:3000" — empty string for same-origin on the web. */
  baseUrl: string;
  /** Supabase access token, sent as a Bearer token (mobile) when present. */
  getAccessToken?: () => Promise<string | null | undefined>;
  fetch?: typeof fetch;
}

/** Typed client for the SIT&Chill server API (Next.js route handlers). */
export function createApiClient({ baseUrl, getAccessToken, fetch: fetchImpl }: ApiClientOptions) {
  const doFetch = fetchImpl ?? globalThis.fetch.bind(globalThis);

  async function request<S extends z.ZodType>(
    path: string,
    schema: S,
    init: { method?: string; body?: unknown } = {},
  ): Promise<z.infer<S>> {
    const headers: Record<string, string> = { Accept: 'application/json' };
    if (init.body !== undefined) headers['Content-Type'] = 'application/json';
    const token = await getAccessToken?.();
    if (token) headers.Authorization = `Bearer ${token}`;

    let res: Response;
    try {
      res = await doFetch(`${baseUrl}${path}`, {
        method: init.method ?? 'GET',
        headers,
        body: init.body === undefined ? undefined : JSON.stringify(init.body),
      });
    } catch (cause) {
      throw new ApiRequestError(0, 'NETWORK', 'Network error', cause);
    }

    const json: unknown = await res.json().catch(() => null);
    if (!res.ok) {
      const parsed = apiErrorSchema.safeParse(json);
      if (parsed.success) {
        const { code, message, details } = parsed.data.error;
        throw new ApiRequestError(res.status, code, message, details);
      }
      throw new ApiRequestError(res.status, 'HTTP_ERROR', `Request failed (${res.status})`);
    }
    const parsed = schema.safeParse(json);
    if (!parsed.success) {
      throw new ApiRequestError(res.status, 'BAD_RESPONSE', 'Unexpected response from server');
    }
    return parsed.data;
  }

  return {
    quote: (body: QuoteRequest): Promise<QuoteResponse> =>
      request('/api/quote', quoteResponseSchema, { method: 'POST', body }),

    checkout: (body: CheckoutRequest): Promise<CheckoutResponse> =>
      request('/api/checkout', checkoutResponseSchema, { method: 'POST', body }),

    getOrder: (orderId: string, token: string): Promise<OrderView> =>
      request(
        `/api/orders/${encodeURIComponent(orderId)}?token=${encodeURIComponent(token)}`,
        orderViewSchema,
      ),

    pickupSlots: (): Promise<PickupSlotsResponse> =>
      request('/api/pickup-slots', pickupSlotsResponseSchema),

    /** Test-mode payment simulator (only when PAYMENTS_MODE=mock on the server). */
    simulatePayment: (orderId: string, token: string): Promise<OrderView> =>
      request('/api/dev/simulate-payment', orderViewSchema, {
        method: 'POST',
        body: { orderId, token },
      }),

    setOrderStatus: (orderId: string, status: Exclude<OrderStatus, 'pending_payment'>) =>
      request(
        `/api/staff/orders/${encodeURIComponent(orderId)}/status`,
        z.object({ id: z.string(), status: z.string() }),
        { method: 'POST', body: { status } },
      ),
  };
}

export type ApiClient = ReturnType<typeof createApiClient>;
