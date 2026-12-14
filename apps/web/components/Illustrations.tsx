/** Original hand-drawn-style street-café doodles (decorative). */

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
