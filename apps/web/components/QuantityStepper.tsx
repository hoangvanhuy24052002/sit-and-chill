'use client';

import { useI18n } from '@/lib/i18n/client';

export function QuantityStepper({
  value,
  min = 0,
  max,
  onChange,
  label,
}: {
  value: number;
  min?: number;
  max: number;
  onChange: (v: number) => void;
  label: string;
}) {
  const { t } = useI18n();
  const btn =
    'grid h-11 w-11 place-items-center rounded-full border-2 border-line-strong bg-surface text-xl font-bold disabled:opacity-40';
  return (
    <div role="group" aria-label={label} className="flex items-center gap-2">
      <button type="button" className={btn} onClick={() => onChange(value - 1)} disabled={value <= min} aria-label={t('item.decrease')}>
        −
      </button>
      <output aria-live="polite" className="w-8 text-center text-lg font-bold">
        {value}
      </output>
      <button type="button" className={btn} onClick={() => onChange(value + 1)} disabled={value >= max} aria-label={t('item.increase')}>
        +
      </button>
    </div>
  );
}
