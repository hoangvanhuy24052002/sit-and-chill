import 'server-only';
import { fetchMenu, fetchSettings, fetchStore } from '@sitchill/api-client';
import { revalidateTag, unstable_cache } from 'next/cache';
import { cache } from 'react';
import { publicEnv } from './publicEnv';
import { createPublicClient } from './supabase/admin';

/**
 * Public menu / store / settings reads for Server Components (RLS: visible items only).
 *
 * They are the same for every visitor, so we keep them in Next.js' server cache instead of
 * asking Supabase on every click. Staff saves clear the cache at once
 * (`invalidatePublicData`), and it also refreshes by itself every 60 s, e.g. after a
 * manual SQL change. Checkout never uses these: prices and tax are always read fresh in
 * lib/orders/service.ts.
 */
export const PUBLIC_DATA_TAG = 'public-store-data';
const options = { tags: [PUBLIC_DATA_TAG], revalidate: 60 };
const storeId = publicEnv.storeId;

// unstable_cache = shared across requests; React cache() = de-duplicated within one render.
export const getMenu = cache(unstable_cache(() => fetchMenu(createPublicClient(), storeId), ['menu', storeId], options));
export const getSettings = cache(unstable_cache(() => fetchSettings(createPublicClient(), storeId), ['settings', storeId], options));
export const getStore = cache(unstable_cache(() => fetchStore(createPublicClient(), storeId), ['store', storeId], options));

/** Call after any staff change to the menu, hours, settings or tax, so customers see it immediately. */
export function invalidatePublicData() {
  revalidateTag(PUBLIC_DATA_TAG, { expire: 0 });
}
