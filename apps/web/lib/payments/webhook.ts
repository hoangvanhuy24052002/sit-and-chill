import type Stripe from 'stripe';

export interface WebhookDeps {
  /** True if this Stripe event id was already processed. */
  alreadyProcessed(eventId: string): Promise<boolean>;
  /** Records the event id (insert … on conflict do nothing). */
  markProcessed(event: { id: string; type: string; paymentIntentId: string | null }): Promise<void>;
  /** Idempotent: safe to call again for an already-paid order. */
  fulfillPayment(orderId: string, paymentIntentId: string, amountCents: number): Promise<unknown>;
  log?: (msg: string, meta?: Record<string, unknown>) => void;
}

export type WebhookOutcome = 'duplicate' | 'fulfilled' | 'ignored';

/**
 * Handles a verified Stripe event. Idempotency is layered:
 *  1. events already seen are acknowledged without work;
 *  2. `fulfillPayment` → `mark_order_paid` only acts on `pending_payment` orders,
 *     under a row lock, so concurrent retries cannot double-assign a pickup number;
 *  3. the event id is recorded only after successful processing, so a failure is
 *     retried by Stripe instead of being silently skipped.
 */
export async function processStripeEvent(event: Stripe.Event, deps: WebhookDeps): Promise<WebhookOutcome> {
  if (await deps.alreadyProcessed(event.id)) return 'duplicate';

  let outcome: WebhookOutcome = 'ignored';
  let paymentIntentId: string | null = null;

  if (event.type === 'payment_intent.succeeded') {
    const intent = event.data.object;
    paymentIntentId = intent.id;
    const orderId = intent.metadata?.order_id;
    if (!orderId) {
      deps.log?.('payment_intent without order_id metadata', { id: intent.id });
    } else if (intent.currency !== 'cad') {
      deps.log?.('unexpected currency', { id: intent.id, currency: intent.currency });
    } else {
      await deps.fulfillPayment(orderId, intent.id, intent.amount_received || intent.amount);
      outcome = 'fulfilled';
    }
  } else if (event.type === 'payment_intent.payment_failed') {
    paymentIntentId = event.data.object.id;
    deps.log?.('payment failed', { id: paymentIntentId, order: event.data.object.metadata?.order_id });
  }

  await deps.markProcessed({ id: event.id, type: event.type, paymentIntentId });
  return outcome;
}
