'use client';

import { fetchMyStaffRole } from '@sitchill/api-client';
import type { AuthChangeEvent, Session, User } from '@supabase/supabase-js';
import { useEffect, useState } from 'react';
import { publicEnv } from '@/lib/publicEnv';
import { getBrowserClient } from '@/lib/supabase/browser';

export interface SessionState {
  /** false until the first check finishes (render nothing auth-specific before that). */
  ready: boolean;
  user: User | null;
  /** First word of the profile's full name, if any. */
  firstName: string | null;
  role: 'owner' | 'staff' | null;
}

function firstNameOf(user: User | null): string | null {
  const full = user?.user_metadata?.full_name;
  if (typeof full !== 'string') return null;
  const first = full.trim().split(/\s+/)[0];
  return first ? first : null;
}

/** Signed-in user and staff role for the header; follows sign-in / sign-out live. */
export function useSession(): SessionState {
  const [state, setState] = useState<SessionState>({ ready: false, user: null, firstName: null, role: null });

  useEffect(() => {
    const supabase = getBrowserClient();
    let cancelled = false;
    const load = async (user: User | null) => {
      const role = user ? await fetchMyStaffRole(supabase, publicEnv.storeId).catch(() => null) : null;
      if (!cancelled) setState({ ready: true, user, firstName: firstNameOf(user), role });
    };
    void supabase.auth.getUser().then(({ data }: { data: { user: User | null } }) => load(data.user));
    const { data: sub } = supabase.auth.onAuthStateChange((event: AuthChangeEvent, session: Session | null) => {
      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT' || event === 'USER_UPDATED') void load(session?.user ?? null);
    });
    return () => {
      cancelled = true;
      sub.subscription.unsubscribe();
    };
  }, []);

  return state;
}
