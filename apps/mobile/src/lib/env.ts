import { DEFAULT_STORE_ID } from '@sitchill/api-client';

// EXPO_PUBLIC_* values are inlined by Metro at build time; reference them literally.
export const env = {
  apiUrl: (process.env.EXPO_PUBLIC_API_URL ?? 'http://10.0.2.2:3000').replace(/\/$/, ''),
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL ?? 'http://10.0.2.2:54321',
  supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '',
  storeId: process.env.EXPO_PUBLIC_STORE_ID || DEFAULT_STORE_ID,
  stripePublishableKey: process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? '',
  merchantId: process.env.EXPO_PUBLIC_STRIPE_MERCHANT_ID ?? 'merchant.ca.sitchill.app',
};

/** Menu images may be app-relative ("/menu/x.svg"); resolve them against the web app. */
export function absoluteUrl(url: string | null): string | null {
  if (!url) return null;
  return url.startsWith('/') ? `${env.apiUrl}${url}` : url;
}
