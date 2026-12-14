import { CAFFEINE_LEVELS, type MenuItem, type Translate } from '@sitchill/core';

/** Allergen tags and a 3-bean caffeine meter for the item page. */
export function ItemFacts({ item, t }: { item: MenuItem; t: Translate }) {
  const level = CAFFEINE_LEVELS.indexOf(item.caffeine); // 0..3
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div>
        <h2 className="mb-2 text-lg font-bold">{t('allergen.title')}</h2>
        {item.allergens.length > 0 ? (
          <ul className="flex flex-wrap gap-2">
            {item.allergens.map((a) => (
              <li key={a} className="rounded-full border-2 border-mango bg-mango-soft px-3 py-1 text-sm font-bold text-ink">
                {t(`allergen.${a}`)}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted">{t('allergen.none')}</p>
        )}
      </div>
      <div>
        <h2 className="mb-2 text-lg font-bold">{t('caffeine.title')}</h2>
        <p className="flex items-center gap-3">
          <span aria-hidden="true" className="flex gap-1">
            {[1, 2, 3].map((n) => (
              <svg key={n} width="22" height="22" viewBox="0 0 24 24" className={n <= level ? 'fill-ink' : 'fill-line'}>
                <ellipse cx="12" cy="12" rx="7" ry="10" transform="rotate(30 12 12)" />
                <path d="M9 4c4 5 2 11 6 16" className="stroke-surface" strokeWidth="1.6" fill="none" />
              </svg>
            ))}
          </span>
          <span className="font-semibold">{t(`caffeine.${item.caffeine}`)}</span>
        </p>
      </div>
    </div>
  );
}
