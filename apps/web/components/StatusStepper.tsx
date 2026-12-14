'use client';

import { CUSTOMER_STEPS, stepIndex, type OrderStatus } from '@sitchill/core';
import { useI18n } from '@/lib/i18n/client';

/** Received → Preparing → Ready → Picked up */
export function StatusStepper({ status }: { status: OrderStatus }) {
  const { t } = useI18n();
  const current = stepIndex(status);
  return (
    <ol className="grid grid-cols-4 gap-2" aria-label={t('order.statusLabel')}>
      {CUSTOMER_STEPS.map((step, i) => {
        const done = current >= 0 && i < current;
        const active = i === current;
        return (
          <li key={step} aria-current={active ? 'step' : undefined} className="flex flex-col items-center gap-2 text-center">
            <span
              aria-hidden="true"
              className={`grid h-10 w-10 place-items-center rounded-full border-2 font-bold ${
                active
                  ? step === 'ready'
                    ? 'ready-pulse border-lantern-500 bg-lantern-500 text-coffee-900'
                    : 'border-lacquer-600 bg-lacquer-600 text-white'
                  : done
                    ? 'border-bamboo-600 bg-bamboo-600 text-white'
                    : 'border-cream-300 bg-white text-coffee-500'
              }`}
            >
              {done ? '✓' : i + 1}
            </span>
            <span className={`text-sm ${active ? 'font-bold' : 'text-coffee-700'}`}>
              {t(`order.status.${step}`)}
              {done && <span className="sr-only"> ✓</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
