import 'server-only';
import { fetchMenu, fetchSettings, fetchStore } from '@sitchill/api-client';
import { cache } from 'react';
import { publicEnv } from './publicEnv';
import { createPublicClient } from './supabase/admin';

// Per-request memoised public reads for Server Components (RLS: visible items only).
export const getMenu = cache(() => fetchMenu(createPublicClient(), publicEnv.storeId));
export const getSettings = cache(() => fetchSettings(createPublicClient(), publicEnv.storeId));
export const getStore = cache(() => fetchStore(createPublicClient(), publicEnv.storeId));
