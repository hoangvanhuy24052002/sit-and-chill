import { formatTime, zonedTimeToUtc, type Locale, type StoreInfo, type Translate } from '@sitchill/core';

// Monday-first display order.
const WEEK = [1, 2, 3, 4, 5, 6, 0];

/** Opening-hours table (shared by Visit us and About). */
export function StoreHours({ store, locale, t }: { store: StoreInfo; locale: Locale; t: Translate }) {
  // Render "HH:mm" in the visitor's locale (any date works for wall-clock times).
  const hhmm = (v: string) => {
    const [h = 0, m = 0] = v.split(':').map(Number);
    return formatTime(zonedTimeToUtc(2026, 6, 1, h, m, store.timezone), locale, store.timezone);
  };
  return (
    <table className="w-full">
      <caption className="sr-only">{t('store.hours')}</caption>
      <tbody>
        {WEEK.map((d) => {
          const h = store.hours.find((x) => x.weekday === d);
          return (
            <tr key={d} className="border-b border-line last:border-0">
              <th scope="row" className="py-2 text-left font-semibold">
                {t(`store.weekday.${d}` as 'store.weekday.0')}
              </th>
              <td className="py-2 text-right">{h ? `${hhmm(h.opens)} – ${hhmm(h.closes)}` : t('store.closedAllDay')}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
