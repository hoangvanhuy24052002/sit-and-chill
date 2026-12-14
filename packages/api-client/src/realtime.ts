import { ORDER_STATUSES, type OrderStatus } from '@sitchill/core';
import type { AnySupabaseClient } from './queries.ts';

export interface OrderStatusEvent {
  status: OrderStatus;
  pickupNumber: string | null;
}

function parseStatusPayload(payload: unknown): OrderStatusEvent | null {
  if (!payload || typeof payload !== 'object') return null;
  const p = payload as Record<string, unknown>;
  if (typeof p.status !== 'string' || !(ORDER_STATUSES as readonly string[]).includes(p.status)) {
    return null;
  }
  return {
    status: p.status as OrderStatus,
    pickupNumber: typeof p.pickup_number === 'string' ? p.pickup_number : null,
  };
}

/**
 * Live status for one order. The database broadcasts on the public topic
 * `order:<public_token>` (see orders_after_status_change), so guests without an
 * account can follow their order. The token is unguessable (UUID v4).
 */
export function subscribeToOrderStatus(
  client: AnySupabaseClient,
  publicToken: string,
  onEvent: (event: OrderStatusEvent) => void,
  onConnectionChange?: (connected: boolean) => void,
): () => void {
  const channel = client
    .channel(`order:${publicToken}`, { config: { private: false } })
    .on('broadcast', { event: 'status' }, (message: { payload?: unknown }) => {
      const event = parseStatusPayload(message.payload);
      if (event) onEvent(event);
    })
    .subscribe((state: string) => onConnectionChange?.(state === 'SUBSCRIBED'));
  return () => {
    void client.removeChannel(channel);
  };
}

/**
 * Staff board feed: Postgres changes on the store's orders. RLS ensures only
 * staff of that store receive rows.
 */
export function subscribeToStoreOrders(
  client: AnySupabaseClient,
  storeId: string,
  onChange: (row: Record<string, unknown>, eventType: 'INSERT' | 'UPDATE' | 'DELETE') => void,
  onConnectionChange?: (connected: boolean) => void,
): () => void {
  let channel: ReturnType<AnySupabaseClient['channel']> | null = null;
  let stopped = false;
  void (async () => {
    // Load the signed-in staff member's token BEFORE joining. If we join first, Realtime
    // treats us as an anonymous visitor and RLS silently hides every order change,
    // even though the channel still reports SUBSCRIBED ("Live").
    const { data } = await client.auth.getSession();
    if (stopped) return;
    if (data.session) await client.realtime.setAuth(data.session.access_token);
    if (stopped) return;
    channel = client
      .channel(`store-orders:${storeId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders', filter: `store_id=eq.${storeId}` },
        (payload: { new: Record<string, unknown>; eventType: 'INSERT' | 'UPDATE' | 'DELETE' }) =>
          onChange(payload.new, payload.eventType),
      )
      .subscribe((state: string) => onConnectionChange?.(state === 'SUBSCRIBED'));
  })();
  return () => {
    stopped = true;
    if (channel) void client.removeChannel(channel);
  };
}
