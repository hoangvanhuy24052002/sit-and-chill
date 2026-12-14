import type { Metadata } from 'next';
import { CheckoutForm } from '@/components/CheckoutForm';
import { createCookieClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Checkout' };

export default async function CheckoutPage() {
  const supabase = await createCookieClient();
  const { data } = await supabase.auth.getUser();
  let name = '';
  if (data.user) {
    const { data: profile } = await supabase.from('profiles').select('full_name').eq('id', data.user.id).maybeSingle();
    name = (profile?.full_name as string | undefined) ?? '';
  }
  return <CheckoutForm user={data.user ? { email: data.user.email ?? '', name } : null} />;
}
