'use client';

import { createApiClient } from '@sitchill/api-client';

/** Same-origin API client for the browser (auth via the Supabase session cookie). */
export const api = createApiClient({ baseUrl: '' });
