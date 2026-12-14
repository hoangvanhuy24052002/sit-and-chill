import type { Metadata } from 'next';
import { OrderStatusView } from '@/components/OrderStatusView';

export const metadata: Metadata = { title: 'Your order', robots: { index: false } };

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ t?: string }>;
}) {
  const { id } = await params;
  const { t: token } = await searchParams;
  return <OrderStatusView orderId={id} token={token ?? ''} />;
}
