import { colors } from '@sitchill/ui';

/** Stylised maple leaf, centred on 0,0 (about 13 units wide). */
export const MAPLE_LEAF_PATH =
  'M0-7 1.6-3.6 3.4-4.6 2.8-1 6-2.2 4.6 1 6.4 2 2.2 2.8 1 2.4.8 6h-1.6L-1 2.4l-1.2.4-4.2-.8 1.8-1-1.4-3.2 3.2 1.2-.6-3.6 1.8 1z';

/**
 * Sit&Chill mark: a low Saigon plastic stool with a phin-filter coffee on top,
 * and a maple leaf rising as the steam. Maple-red badge, so it reads in both
 * themes and at 32px. Same artwork as public/brand/logo-mark.svg.
 */
export function LogoMark({ size = 40, title }: { size?: number; title?: string }) {
  const cream = colors.cream[50];
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      className="shrink-0"
    >
      <rect width="64" height="64" rx="16" fill={colors.maple[600]} />
      <path
        d="M24 9.5c-2 2.2 2 4 0 6.5M40 9.5c-2 2.2 2 4 0 6.5"
        fill="none"
        stroke={colors.cream[100]}
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity=".75"
      />
      <path transform="translate(32 12) scale(1.05)" d={MAPLE_LEAF_PATH} fill={colors.lantern[500]} />
      <rect x="21" y="20" width="22" height="4.5" rx="2.25" fill={colors.cream[100]} />
      <path d="M25 24.5h14l-.8 4.5H25.8z" fill={colors.cream[100]} />
      <path d="M23.5 29h17l-2 9.5h-13z" fill={cream} />
      <path d="M24.6 33h14.8l-1 5.5H25.6z" fill={colors.coffee[700]} />
      <rect x="12" y="38.5" width="40" height="6.5" rx="3.25" fill={cream} />
      <path d="M17 45h5.2l-2.6 12H14zM47 45h-5.2l2.6 12H50z" fill={cream} />
      <rect x="19" y="50" width="26" height="3.2" rx="1.6" fill={cream} />
    </svg>
  );
}

/** Full logo: mark + "Sit&Chill" wordmark (theme-aware text colours). */
export function Logo({ size = 40, compact = false }: { size?: number; compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <LogoMark size={size} />
      <span
        className={`font-display font-extrabold leading-none tracking-tight text-ink ${
          compact ? 'hidden text-2xl sm:inline' : 'text-2xl'
        }`}
      >
        Sit<span className="text-primary-ink">&amp;</span>Chill
      </span>
    </span>
  );
}
