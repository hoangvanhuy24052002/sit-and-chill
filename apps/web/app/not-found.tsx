import Link from 'next/link';
import { PhinLoader } from '@/components/PhinLoader';
import { getT } from '@/lib/i18n/server';

export default async function NotFound() {
  const { t } = await getT();
  return (
    <div className="card mx-auto max-w-md space-y-4 p-8 text-center">
      <h1 className="text-3xl font-extrabold">404</h1>
      <PhinLoader label={t('item.notFound')} />
      <Link href="/menu" className="btn btn-primary">
        {t('cart.browse')}
      </Link>
    </div>
  );
}
