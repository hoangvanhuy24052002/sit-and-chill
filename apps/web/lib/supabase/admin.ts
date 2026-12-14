import 'server-only';
import { createClient } from '@supabase/supabase-js';
import { serverEnv } from '../env';
import { publicEnv } from '../publicEnv';

/**
 * Service-role client: bypasses RLS. Server only — used for pricing, creating and
 * paying orders, and staff writes after an explicit role check.
 */
export function createAdminClient() {
  return createClient(publicEnv.supabaseUrl, serverEnv().SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/** Anonymous server client for public reads in Server Components (RLS applies). */
export function createPublicClient() {
  return createClient(publicEnv.supabaseUrl, publicEnv.supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/** Client acting as a specific user (RLS + auth.uid() apply), from a bearer token. */
export function createUserClient(accessToken: string) {
  return createClient(publicEnv.supabaseUrl, publicEnv.supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
  });
}
