import type Stripe from 'stripe';
import { errorResponse, ok } from '@/lib/api/http';
import { serverEnv } from '@/lib/env';
import { fulfillPayment } from '@/lib/orders/service';
import { getStripe } from '@/lib/payments/stripe';
import { processStripeEvent } from '@/lib/payments/webhook';
import { createAdminClient } from '@/lib/supabase/admin';

export async function POST(req: Request) {
  const secret = serverEnv().STRIPE_WEBHOOK_SECRET;
  const signature = req.headers.get('stripe-signature');
  if (!secret || !signature) return errorResponse(400, 'BAD_SIGNATURE', 'Missing signature');

  // Signature verification needs the exact raw body.
  const payload = await req.text();
  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(payload, signature, secret);
  } catch {
    return errorResponse(400, 'BAD_SIGNATURE', 'Invalid signature');
  }

  const admin = createAdminClient();
  try {
    const outcome = await processStripeEvent(event, {
      alreadyProcessed: async (id) => {
        const { data } = await admin.from('stripe_events').select('id').eq('id', id).maybeSingle();
        return Boolean(data);
      },
      markProcessed: async ({ id, type, paymentIntentId }) => {
        await admin
          .from('stripe_events')
          .upsert({ id, type, payment_intent_id: paymentIntentId }, { onConflict: 'id', ignoreDuplicates: true });
      },
      fulfillPayment,
      log: (msg, meta) => console.warn(`[stripe] ${msg}`, meta),
    });
    return ok({ received: true, outcome });
  } catch (err) {
    console.error('[stripe] webhook processing failed', { id: event.id, err });
    // Non-2xx makes Stripe retry later; processing is idempotent.
    return errorResponse(500, 'WEBHOOK_FAILED', 'Processing failed');
  }
}
