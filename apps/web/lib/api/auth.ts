import 'server-only';
import type { StaffRole } from '@sitchill/core';
import type { SupabaseClient, User } from '@supabase/supabase-js';
import { createAdminClient, createUserClient } from '../supabase/admin';
import { createCookieClient } from '../supabase/server';
import { publicEnv } from '../publicEnv';
import { ApiError } from './http';

export interface RequestUser {
  user: User;
  /** A client acting as this user, so RLS and auth.uid() apply. */
  client: SupabaseClient;
}

/** Resolves the caller from a Bearer token (mobile) or the session cookie (web). */
export async function getRequestUser(req: Request): Promise<RequestUser | null> {
  const header = req.headers.get('authorization');
  if (header?.toLowerCase().startsWith('bearer ')) {
    const token = header.slice(7).trim();
    const client = createUserClient(token);
    const { data, error } = await client.auth.getUser(token);
    if (error || !data.user) return null;
    return { user: data.user, client };
  }
  const client = await createCookieClient();
  const { data } = await client.auth.getUser();
  return data.user ? { user: data.user, client } : null;
}

export async function getStaffRole(userId: string, storeId = publicEnv.storeId): Promise<StaffRole | null> {
  const { data } = await createAdminClient()
    .from('staff_roles')
    .select('role')
    .eq('user_id', userId)
    .eq('store_id', storeId)
    .maybeSingle();
  return (data?.role as StaffRole | undefined) ?? null;
}

/** Throws 401/403 unless the caller has one of `roles` at the store. */
export async function requireStaff(
  req: Request,
  roles: StaffRole[] = ['owner', 'staff'],
): Promise<RequestUser & { role: StaffRole }> {
  const caller = await getRequestUser(req);
  if (!caller) throw new ApiError(401, 'UNAUTHENTICATED', 'Sign in required');
  const role = await getStaffRole(caller.user.id);
  if (!role || !roles.includes(role)) throw new ApiError(403, 'FORBIDDEN', 'Not allowed');
  return { ...caller, role };
}
