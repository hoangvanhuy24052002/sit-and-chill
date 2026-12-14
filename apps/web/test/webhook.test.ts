import type Stripe from 'stripe';
import { describe, expect, it, vi } from 'vitest';
import { processStripeEvent, type WebhookDeps } from '@/lib/payments/webhook';

function succeeded(id: string, orderId?: string, currency = 'cad'): Stripe.Event {
  return {
    id,
    type: 'payment_intent.succeeded',
    data: {
      object: { id: 'pi_123', amount: 1762, amount_received: 1762, currency, metadata: orderId ? { order_id: orderId } : {} },
    },
  } as unknown as Stripe.Event;
}

/** In-memory stand-in for the stripe_events table + the idempotent mark_order_paid. */
function fakeDeps() {
  const seen = new Set<string>();
  const paid = new Map<string, string>();
  let counter = 0;
  const fulfillPayment = vi.fn(async (orderId: string) => {
    if (!paid.has(orderId)) paid.set(orderId, `A-${String(++counter).padStart(3, '0')}`);
    return paid.get(orderId);
  });
  const deps: WebhookDeps = {
    alreadyProcessed: async (id) => seen.has(id),
    markProcessed: async ({ id }) => {
      seen.add(id);
    },
    fulfillPayment,
  };
  return { deps, paid, fulfillPayment };
}

describe('Stripe webhook processing', () => {
  it('fulfils a successful payment once', async () => {
    const { deps, paid } = fakeDeps();
    expect(await processStripeEvent(succeeded('evt_1', 'order-1'), deps)).toBe('fulfilled');
    expect(paid.get('order-1')).toBe('A-001');
  });

  it('acknowledges retries of the same event without reprocessing', async () => {
    const { deps, fulfillPayment } = fakeDeps();
    await processStripeEvent(succeeded('evt_1', 'order-1'), deps);
    expect(await processStripeEvent(succeeded('evt_1', 'order-1'), deps)).toBe('duplicate');
    expect(fulfillPayment).toHaveBeenCalledTimes(1);
  });

  it('a different event for the same order never creates a second pickup number', async () => {
    const { deps, paid } = fakeDeps();
    await processStripeEvent(succeeded('evt_1', 'order-1'), deps);
    await processStripeEvent(succeeded('evt_2', 'order-1'), deps);
    expect([...paid.values()]).toEqual(['A-001']);
  });

  it('does not record the event when processing fails, so Stripe retries it', async () => {
    const { deps } = fakeDeps();
    const failing = { ...deps, fulfillPayment: vi.fn().mockRejectedValue(new Error('db down')) };
    await expect(processStripeEvent(succeeded('evt_9', 'order-9'), failing)).rejects.toThrow('db down');
    expect(await deps.alreadyProcessed('evt_9')).toBe(false);
  });

  it('ignores payments without an order id or in another currency', async () => {
    const { deps, fulfillPayment } = fakeDeps();
    expect(await processStripeEvent(succeeded('evt_3'), deps)).toBe('ignored');
    expect(await processStripeEvent(succeeded('evt_4', 'order-4', 'usd'), deps)).toBe('ignored');
    expect(fulfillPayment).not.toHaveBeenCalled();
  });

  it('ignores unrelated event types', async () => {
    const { deps } = fakeDeps();
    const event = { id: 'evt_5', type: 'charge.refunded', data: { object: {} } } as unknown as Stripe.Event;
    expect(await processStripeEvent(event, deps)).toBe('ignored');
  });
});
