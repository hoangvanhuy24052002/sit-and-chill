import type { DisplayName } from '@sitchill/core';

const SIZES = {
  /** Menu cards: 20–22px name, 15–16px subtitle. */
  card: { main: 'text-card-name', sub: 'text-subtitle' },
  /** Item details title: 28–32px. */
  title: { main: 'text-item-title sm:text-[2rem]', sub: 'text-lg' },
  /** Cart, checkout, receipts, staff board lines. */
  line: { main: 'text-lg', sub: 'text-subtitle' },
} as const;

/**
 * Main name (UI language) first, larger and bold; Vietnamese (or English in the
 * Vietnamese UI) underneath, smaller and muted. Long names wrap; never truncated.
 */
export function ItemName({
  name,
  size = 'line',
  as: Tag = 'p',
  id,
}: {
  name: DisplayName;
  size?: keyof typeof SIZES;
  as?: 'p' | 'h1' | 'h2' | 'h3';
  id?: string;
}) {
  const s = SIZES[size];
  return (
    <div className="min-w-0">
      <Tag id={id} lang={name.primaryLang} className={`${s.main} font-display font-extrabold leading-tight [overflow-wrap:anywhere]`}>
        {name.primary}
      </Tag>
      {name.secondary && (
        <p lang={name.secondaryLang} className={`${s.sub} mt-0.5 font-medium leading-snug text-muted [overflow-wrap:anywhere]`}>
          {name.secondary}
        </p>
      )}
    </div>
  );
}
