import { formatTime, getOpenStatus, intlLocale, type Locale, type StoreInfo, type Translate } from '@sitchill/core';

export function OpenBadge({
  store,
  paused,
  locale,
  t,
  now = new Date(),
}: {
  store: StoreInfo;
  paused: boolean;
  locale: Locale;
  t: Translate;
  now?: Date;
}) {
  const status = getOpenStatus(now, store.hours, store.timezone);
  if (paused) {
    return (
      <span className="inline-flex items-center gap-2 rounded-full bg-mango-soft px-3 py-1 text-sm font-semibold text-ink">
        <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-mango" />
        {t('store.paused')}
      </span>
    );
  }
  if (status.isOpen) {
    return (
      <span className="inline-flex items-center gap-2 rounded-full bg-success-soft px-3 py-1 text-sm font-semibold text-success-ink">
        <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-success" />
        {t('store.open')}
        {status.closesAt && (
          <span className="font-normal">· {t('store.closesAt', { time: formatTime(status.closesAt, locale, store.timezone) })}</span>
        )}
      </span>
    );
  }
  const next = status.nextOpensAt
    ? new Intl.DateTimeFormat(intlLocale(locale), {
        timeZone: store.timezone,
        weekday: 'short',
        hour: 'numeric',
        minute: '2-digit',
      }).format(status.nextOpensAt)
    : null;
  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-primary-soft px-3 py-1 text-sm font-semibold text-primary-ink">
      <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-primary" />
      {t('store.closed')}
      {next && <span className="font-normal">· {t('store.opensAt', { time: next })}</span>}
    </span>
  );
}
