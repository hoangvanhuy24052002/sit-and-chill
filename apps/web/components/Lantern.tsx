import { colors } from '@sitchill/ui';

/** Hội An silk lantern. Glows when `lit` (order Ready). Decorative. */
export function Lantern({
  lit = false,
  color = colors.stoolRed[500],
  size = 48,
}: {
  lit?: boolean;
  color?: string;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size * 1.5}
      viewBox="0 0 40 60"
      aria-hidden="true"
      className={lit ? 'lantern-glow' : undefined}
    >
      <line x1="20" y1="0" x2="20" y2="8" stroke={colors.coffee[700]} strokeWidth="1.5" />
      <rect x="14" y="8" width="12" height="4" rx="1" fill={colors.lantern[500]} />
      <ellipse cx="20" cy="28" rx="15" ry="16" fill={lit ? colors.lantern[300] : color} />
      <path d="M10 18q10 10 0 20M30 18q-10 10 0 20M20 12v32" stroke={colors.lantern[500]} strokeWidth="1" fill="none" opacity="0.7" />
      <rect x="14" y="43" width="12" height="4" rx="1" fill={colors.lantern[500]} />
      <path d="M17 47l-1 12M20 47v13M23 47l1 12" stroke={colors.lantern[500]} strokeWidth="1.2" />
    </svg>
  );
}
