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
      <span className="inline-flex items-center gap-2 rounded-full bg-lantern-100 px-3 py-1 text-sm font-semibold text-coffee-900">
        <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-lantern-500" />
        {t('store.paused')}
      </span>
    );
  }
  if (status.isOpen) {
    return (
      <span className="inline-flex items-center gap-2 rounded-full bg-bamboo-100 px-3 py-1 text-sm font-semibold text-bamboo-700">
        <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-bamboo-600" />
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
    <span className="inline-flex items-center gap-2 rounded-full bg-lacquer-100 px-3 py-1 text-sm font-semibold text-lacquer-700">
      <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-lacquer-600" />
      {t('store.closed')}
      {next && <span className="font-normal">· {t('store.opensAt', { time: next })}</span>}
    </span>
  );
}
