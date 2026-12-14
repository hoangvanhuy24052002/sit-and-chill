import 'server-only';
import Stripe from 'stripe';
import { ApiError } from '../api/http';
import { serverEnv } from '../env';

let stripe: Stripe | undefined;

export function getStripe(): Stripe {
  const key = serverEnv().STRIPE_SECRET_KEY;
  if (!key) throw new ApiError(503, 'PAYMENTS_NOT_CONFIGURED', 'Stripe is not configured');
  if (!key.startsWith('sk_test_') && process.env.NODE_ENV !== 'production') {
    console.warn('[stripe] Using a non-test key outside production. Double-check STRIPE_SECRET_KEY.');
  }
  stripe ??= new Stripe(key, { appInfo: { name: 'SIT&Chill' } });
  return stripe;
}
