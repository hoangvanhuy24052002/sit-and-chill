import type { Badge, Translate } from '@sitchill/core';

const EMOJI: Record<Badge, string> = { best_seller: '🔥', must_try: '✨', vegan: '🌱' };

/** Tilted sticker badges. Emojis are decorative (hidden from screen readers). */
export function Badges({ badges, t, className = '' }: { badges: Badge[]; t: Translate; className?: string }) {
  if (badges.length === 0) return null;
  return (
    <ul className={`flex flex-wrap gap-2 ${className}`} aria-label={t('staff.badges')}>
      {badges.map((b) => (
        <li key={b} className={`sticker sticker-${b}`}>
          {t(`badge.${b}`)}
          <span aria-hidden="true">{EMOJI[b]}</span>
        </li>
      ))}
    </ul>
  );
}
