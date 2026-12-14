'use client';

import { createBrowserClient } from '@supabase/ssr';
import { publicEnv } from '../publicEnv';

let client: ReturnType<typeof createBrowserClient> | undefined;

export function getBrowserClient() {
  client ??= createBrowserClient(publicEnv.supabaseUrl, publicEnv.supabaseAnonKey);
  return client;
}
