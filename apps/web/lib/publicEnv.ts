import { DEFAULT_STORE_ID } from '@sitchill/api-client';

// NEXT_PUBLIC_* values are inlined at build time, so they must be referenced literally.
export const publicEnv = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? 'http://127.0.0.1:54321',
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '',
  storeId: process.env.NEXT_PUBLIC_STORE_ID || DEFAULT_STORE_ID,
  stripePublishableKey: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? '',
};
