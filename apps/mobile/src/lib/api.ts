import { createApiClient } from '@sitchill/api-client';
import { env } from './env';
import { supabase } from './supabase';

/** Server API (prices, checkout, orders). Sends the Supabase session as a Bearer token. */
export const api = createApiClient({
  baseUrl: env.apiUrl,
  getAccessToken: async () => (await supabase.auth.getSession()).data.session?.access_token,
});
