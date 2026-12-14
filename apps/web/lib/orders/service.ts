import 'server-only';
import {
  fetchItemsByIds,
  fetchSettings,
  fetchStore,
  fetchTaxConfig,
} from '@sitchill/api-client';
import {
  getOpenStatus,
  getPickupSlots,
  priceCart,
  validatePickup,
  type CheckoutRequest,
  type CheckoutResponse,
  type LineError,
  type OrderView,
  type PickupSlotsResponse,
  type PricedLine,
  type QuoteResponse,
} from '@sitchill/core';
import type { User } from '@supabase/supabase-js';
import { ApiError } from '../api/http';
import { mockPaymentsAllowed, resolvePaymentsMode, serverEnv } from '../env';
import { publicEnv } from '../publicEnv';
import { createAdminClient } from '../supabase/admin';
import { getStripe } from '../payments/stripe';
import { sendReceiptEmail } from '../email/receipt';
import { mapOrderView, ORDER_VIEW_FIELDS, type OrderRow } from './view';

const SLOT_DAYS = 2;

type LineInputs = CheckoutRequest['lines'];

/** First user-facing error code for a set of line errors (keys of errors.* messages). */
function cartErrorCode(errors: LineError[]): string {
  const codes = new Set(errors.map((e) => e.code));
  for (const c of ['ITEM_NOT_FOUND', 'ITEM_SOLD_OUT', 'ITEM_UNAVAILABLE'] as const) {
    if (codes.has(c)) return c;
  }
  return 'INVALID_SELECTION';
}

/** Loads authoritative menu + tax data and prices the cart. Server only. */
export async function priceOnServer(lines: LineInputs) {
  const admin = createAdminClient();
  const [items, taxConfig] = await Promise.all([
    fetchItemsByIds(admin, lines.map((l) => l.itemId), publicEnv.storeId),
    fetchTaxConfig(admin),
  ]);
  const result = priceCart(items, lines, taxConfig);
  if (!result.ok) {
    throw new ApiError(422, cartErrorCode(result.errors), 'Some items in the cart are invalid', {
      lineErrors: result.errors,
    });
  }
  return result;
}

export async function quote(lines: LineInputs): Promise<QuoteResponse> {
  const result = await priceOnServer(lines);
  return {
    totals: result.totals,
    lines: result.lines.map((l) => ({
      itemId: l.itemId,
      quantity: l.quantity,
      unitPriceCents: l.unitPriceCents,
      lineTotalCents: l.lineTotalCents,
    })),
  };
}

export async function pickupSlots(now = new Date()): Promise<PickupSlotsResponse> {
  const admin = createAdminClient();
  const [store, settings] = await Promise.all([
    fetchStore(admin, publicEnv.storeId),
    fetchSettings(admin, publicEnv.storeId),
  ]);
  const status = getOpenStatus(now, store.hours, store.timezone);
  const slots = settings.onlineOrderingPaused
    ? []
    : getPickupSlots(now, store.hours, store.timezone, {
        intervalMinutes: settings.slotIntervalMinutes,
        leadMinutes: settings.pickupLeadMinutes,
        days: SLOT_DAYS,
      });
  return {
    isOpen: status.isOpen,
    paused: settings.onlineOrderingPaused,
    pauseMessage: settings.onlineOrderingPaused ? settings.pauseMessage : '',
    asapAvailable: status.isOpen && !settings.onlineOrderingPaused,
    leadMinutes: settings.pickupLeadMinutes,
    slots: slots.map((s) => s.toISOString()),
  };
}

function orderItemsPayload(lines: PricedLine[]) {
  return lines.map((l) => ({
    menu_item_id: l.itemId,
    name_vi: l.item.nameVi,
    name_en: l.item.nameEn,
    name_fr: l.item.nameFr,
    quantity: l.quantity,
    unit_price_cents: l.unitPriceCents,
    line_total_cents: l.lineTotalCents,
    tax_category_code: l.taxCategoryCode,
    note: l.note ?? '',
    selections: l.selections.map((s) => ({
      optionId: s.optionId,
      optionCode: s.optionCode,
      choiceId: s.choiceId,
      choiceCode: s.choiceCode,
      choiceName: s.choiceName,
      priceDeltaCents: s.priceDeltaCents,
    })),
  }));
}

/**
 * Validates the request, re-prices everything server-side, stores a
 * `pending_payment` order and creates the Stripe PaymentIntent for the
 * server-computed total. Client-sent prices are never read.
 */
export async function createCheckout(
  req: CheckoutRequest,
  user: User | null,
  now = new Date(),
): Promise<CheckoutResponse> {
  const env = serverEnv();
  const mode = resolvePaymentsMode(env);
  if (mode === 'mock' && !mockPaymentsAllowed(env)) {
    throw new ApiError(503, 'PAYMENTS_NOT_CONFIGURED', 'Online payments are not configured');
  }

  const admin = createAdminClient();
  const [store, settings] = await Promise.all([
    fetchStore(admin, publicEnv.storeId),
    fetchSettings(admin, publicEnv.storeId),
  ]);
  if (settings.onlineOrderingPaused) {
    throw new ApiError(409, 'STORE_PAUSED', settings.pauseMessage || 'Online ordering is paused');
  }

  const pickup = validatePickup(
    req.pickup.type === 'asap' ? { type: 'asap' } : { type: 'scheduled', at: new Date(req.pickup.at) },
    now,
    store.hours,
    store.timezone,
    {
      intervalMinutes: settings.slotIntervalMinutes,
      leadMinutes: settings.pickupLeadMinutes,
      days: SLOT_DAYS,
    },
  );
  if (!pickup.ok) throw new ApiError(409, pickup.reason, 'Pickup time unavailable');

  const priced = await priceOnServer(req.lines);
  const { totals } = priced;
  const gst = totals.taxes.find((t) => t.code === 'GST');
  const pst = totals.taxes.find((t) => t.code === 'PST');

  const { data: orderId, error } = await admin.rpc('create_pending_order', {
    p_order: {
      store_id: publicEnv.storeId,
      user_id: user?.id ?? '',
      customer_name: req.customer.name,
      customer_email: req.customer.email,
      customer_phone: req.customer.phone ?? '',
      locale: req.locale,
      marketing_opt_in: req.customer.marketingOptIn,
      notes: req.notes ?? '',
      pickup_type: req.pickup.type,
      pickup_at: pickup.pickupAt.toISOString(),
      subtotal_cents: totals.subtotalCents,
      gst_cents: gst?.amountCents ?? 0,
      pst_cents: pst?.amountCents ?? 0,
      tax_cents: totals.taxCents,
      total_cents: totals.totalCents,
      gst_rate_bps: gst?.rateBps ?? 0,
      pst_rate_bps: pst?.rateBps ?? 0,
      tax_breakdown: totals.taxes,
      payment_mode: mode,
    },
    p_items: orderItemsPayload(priced.lines),
  });
  if (error || typeof orderId !== 'string') {
    console.error('[checkout] create_pending_order failed', error);
    throw new ApiError(500, 'ORDER_CREATE_FAILED', 'Could not create the order');
  }

  const { data: tokenRow } = await admin
    .from('orders')
    .select('public_token')
    .eq('id', orderId)
    .single();
  const token = tokenRow?.public_token as string;

  // Signed-in customers: remember CASL consent on their profile too (opt-in only).
  if (user && req.customer.marketingOptIn) {
    await admin
      .from('profiles')
      .update({ marketing_opt_in: true, marketing_opt_in_at: now.toISOString() })
      .eq('id', user.id)
      .eq('marketing_opt_in', false);
  }

  if (mode === 'mock') {
    return { orderId, token, totals, payment: { mode: 'mock' } };
  }

  try {
    const intent = await getStripe().paymentIntents.create(
      {
        amount: totals.totalCents,
        currency: 'cad',
        automatic_payment_methods: { enabled: true }, // cards, Apple Pay, Google Pay
        metadata: { order_id: orderId, store_id: publicEnv.storeId },
        description: `Sit&Chill order ${orderId.slice(0, 8)}`,
      },
      { idempotencyKey: `order-${orderId}` },
    );
    await admin.from('orders').update({ stripe_payment_intent_id: intent.id }).eq('id', orderId);
    if (!intent.client_secret) throw new Error('PaymentIntent has no client secret');
    return {
      orderId,
      token,
      totals,
      payment: {
        mode: 'stripe',
        clientSecret: intent.client_secret,
        publishableKey: publicEnv.stripePublishableKey,
      },
    };
  } catch (err) {
    console.error('[checkout] Stripe PaymentIntent failed', err);
    await admin.from('orders').update({ status: 'cancelled' }).eq('id', orderId);
    throw new ApiError(502, 'PAYMENT_PROVIDER_ERROR', 'Could not start payment');
  }
}

/**
 * Marks an order paid (idempotent, atomic pickup number in Postgres) and sends
 * the receipt the first time only.
 */
export async function fulfillPayment(
  orderId: string,
  paymentIntentId: string,
  amountCents: number,
): Promise<{ pickupNumber: string | null; newlyPaid: boolean }> {
  const admin = createAdminClient();
  const { data, error } = await admin.rpc('mark_order_paid', {
    p_order_id: orderId,
    p_payment_intent_id: paymentIntentId,
    p_amount_cents: amountCents,
  });
  if (error) {
    console.error('[payments] mark_order_paid failed', { orderId, error });
    throw new ApiError(500, 'FULFILLMENT_FAILED', 'Could not confirm payment');
  }
  const row = (data as { pickup_number: string | null; newly_paid: boolean }[])[0];
  const newlyPaid = row?.newly_paid ?? false;
  if (newlyPaid) {
    try {
      const [view, contact] = await Promise.all([
        getOrderViewById(orderId),
        admin.from('orders').select('customer_email, public_token').eq('id', orderId).single(),
      ]);
      if (view && contact.data) {
        await sendReceiptEmail(
          view,
          contact.data.customer_email as string,
          contact.data.public_token as string,
        );
        await admin.from('orders').update({ receipt_sent_at: new Date().toISOString() }).eq('id', orderId);
      }
    } catch (err) {
      // A failed email must never fail the payment confirmation.
      console.error('[payments] receipt email failed', { orderId, err });
    }
  }
  return { pickupNumber: row?.pickup_number ?? null, newlyPaid };
}

async function getOrderViewById(orderId: string): Promise<OrderView | null> {
  const { data } = await createAdminClient()
    .from('orders')
    .select(ORDER_VIEW_FIELDS)
    .eq('id', orderId)
    .maybeSingle();
  return data ? mapOrderView(data as unknown as OrderRow) : null;
}

/**
 * Public order lookup by id + unguessable token. If a Stripe payment succeeded
 * but the webhook hasn't arrived yet (e.g. `stripe listen` not running locally),
 * reconcile by asking Stripe directly.
 */
export async function getOrderForCustomer(orderId: string, token: string): Promise<OrderView> {
  const admin = createAdminClient();
  const { data } = await admin
    .from('orders')
    .select(`${ORDER_VIEW_FIELDS}, stripe_payment_intent_id, payment_mode`)
    .eq('id', orderId)
    .eq('public_token', token)
    .maybeSingle();
  if (!data) throw new ApiError(404, 'NOT_FOUND', 'Order not found');
  const row = data as unknown as OrderRow & {
    stripe_payment_intent_id: string | null;
    payment_mode: string;
  };

  if (row.status === 'pending_payment' && row.payment_mode === 'stripe' && row.stripe_payment_intent_id) {
    try {
      const intent = await getStripe().paymentIntents.retrieve(row.stripe_payment_intent_id);
      if (intent.status === 'succeeded' && intent.metadata.order_id === orderId) {
        await fulfillPayment(orderId, intent.id, intent.amount_received);
        const fresh = await getOrderViewById(orderId);
        if (fresh) return fresh;
      }
    } catch (err) {
      console.warn('[orders] reconcile with Stripe failed', err);
    }
  }
  return mapOrderView(row);
}

/** Test-mode simulator: behaves exactly like a successful Stripe webhook. */
export async function simulatePayment(orderId: string, token: string): Promise<OrderView> {
  if (!mockPaymentsAllowed(serverEnv())) {
    throw new ApiError(404, 'NOT_FOUND', 'Not available');
  }
  const admin = createAdminClient();
  const { data } = await admin
    .from('orders')
    .select('id, total_cents, payment_mode')
    .eq('id', orderId)
    .eq('public_token', token)
    .maybeSingle();
  if (!data || data.payment_mode !== 'mock') throw new ApiError(404, 'NOT_FOUND', 'Order not found');
  await fulfillPayment(orderId, `mock_pi_${orderId}`, data.total_cents as number);
  return getOrderForCustomer(orderId, token);
}
