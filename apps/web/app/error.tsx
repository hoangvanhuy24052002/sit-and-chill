'use client';

import { useI18n } from '@/lib/i18n/client';

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const { t } = useI18n();
  return (
    <div role="alert" className="card mx-auto max-w-md space-y-4 p-8 text-center">
      <p className="text-lg font-semibold">{t('errors.generic')}</p>
      <button type="button" className="btn btn-primary" onClick={reset}>
        {t('common.retry')}
      </button>
    </div>
  );
}
