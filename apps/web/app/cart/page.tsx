import type { Metadata } from 'next';
import { CartView } from '@/components/CartView';
import { getSettings } from '@/lib/data';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Cart' };

export default async function CartPage() {
  const settings = await getSettings();
  return <CartView uberEatsUrl={settings.uberEatsUrl} />;
}
