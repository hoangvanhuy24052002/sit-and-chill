/** Original hand-drawn-style street-café doodles (decorative). */
import { MAPLE_LEAF_PATH } from './Logo';

export function Stool({ size = 56, color = 'fill-primary', className = '' }: { size?: number; color?: string; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className={className}>
      <rect x="10" y="12" width="44" height="10" rx="4" className={`${color} stroke-ink`} strokeWidth="2.5" />
      <path d="M15 22 L11 56 M49 22 L53 56 M24 22 L22 52 M40 22 L42 52" className="stroke-ink" strokeWidth="3" strokeLinecap="round" />
      <path d="M14 40 h36" className="stroke-ink" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function Scooter({ size = 96, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={(size * 2) / 3} viewBox="0 0 96 64" aria-hidden="true" className={className}>
      <circle cx="20" cy="50" r="10" className="fill-surface stroke-ink" strokeWidth="3" />
      <circle cx="76" cy="50" r="10" className="fill-surface stroke-ink" strokeWidth="3" />
      <path d="M20 50 L36 34 h26 l14 16" className="fill-blue stroke-ink" strokeWidth="3" strokeLinejoin="round" />
      <path d="M62 34 L70 12 h10" className="stroke-ink" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <rect x="34" y="24" width="22" height="8" rx="4" className="fill-ink" />
      {/* a coffee in the basket */}
      <path d="M80 6 h8 l-1.5 10 h-5z" className="fill-mango stroke-ink" strokeWidth="2" />
    </svg>
  );
}

export function PhinCup({ size = 64, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className={className}>
      <rect x="18" y="6" width="28" height="6" rx="3" className="fill-muted" />
      <path d="M20 12 h24 l-3 14 h-18z" className="fill-surface-alt stroke-ink" strokeWidth="2.5" />
      <rect x="12" y="26" width="40" height="5" rx="2.5" className="fill-muted" />
      <path d="M18 34 h28 l-3 24 h-22z" className="fill-surface stroke-ink" strokeWidth="2.5" />
      <path d="M19.5 44 h25 l-1.6 12.5 h-21.8z" className="fill-muted" />
    </svg>
  );
}

/** Maple leaf (decorative). */
export function MapleLeaf({ size = 28, className = 'fill-primary' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="-8 -8 16 16" aria-hidden="true" className={className}>
      <path d={MAPLE_LEAF_PATH} />
      <path d="M0 5.5v2.5" className="stroke-current" strokeWidth="0.8" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Section divider: North Shore mountains, a hint of the Burnaby / Vancouver skyline
 * and a row of Saigon lanterns on a string. Stretches to the container width.
 */
export function SkylineDivider({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 1200 90" preserveAspectRatio="none" aria-hidden="true" className={`block h-14 w-full sm:h-20 ${className}`}>
      <path d="M0 90V58l90-30 70 22 110-44 95 40 80-26 120 38 90-30 110 34 100-40 95 30 90-18 150 36v20z" className="fill-blue-soft" />
      <path d="M0 90V70l140-24 120 26 160-30 150 30 130-20 160 26 140-24 200 22v14z" className="fill-success-soft" />
      <g className="fill-line">
        <rect x="770" y="40" width="16" height="50" />
        <rect x="790" y="28" width="20" height="62" />
        <rect x="814" y="46" width="14" height="44" />
        <rect x="832" y="18" width="18" height="72" />
        <path d="M841 6l4 12h-8z" />
        <rect x="854" y="36" width="22" height="54" />
        <rect x="880" y="50" width="14" height="40" />
      </g>
      <path d="M40 14 Q300 40 600 16 T1160 14" fill="none" className="stroke-muted" strokeWidth="1.5" strokeDasharray="2 3" />
      {[120, 330, 520, 960, 1100].map((x, i) => (
        <g key={x} transform={`translate(${x} ${i % 2 ? 26 : 22})`}>
          <rect x="-1" y="-6" width="2" height="6" className="fill-muted" />
          <ellipse cx="0" cy="7" rx="7" ry="9" className={['fill-primary', 'fill-mango', 'fill-primary', 'fill-mango', 'fill-lotus'][i]} />
        </g>
      ))}
    </svg>
  );
}
