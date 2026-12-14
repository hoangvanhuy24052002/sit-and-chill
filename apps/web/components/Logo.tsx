import { colors } from '@sitchill/ui';

/** Placeholder mark: a low plastic street stool with an iced cà phê on top. */
export function LogoMark({ size = 40, title }: { size?: number; title?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      {/* cup */}
      <path d="M22 6h20l-2.5 22h-15z" fill={colors.cream[100]} stroke={colors.coffee[900]} strokeWidth="2" />
      <path d="M23.2 15h17.6l-1.6 13H24.8z" fill={colors.coffee[700]} />
      <path d="M24.3 24h15.4l-.5 4H24.8z" fill={colors.cream[300]} />
      <rect x="35" y="2" width="2.5" height="14" rx="1" fill={colors.stoolBlue[500]} transform="rotate(12 36 9)" />
      {/* stool seat */}
      <rect x="10" y="30" width="44" height="7" rx="3" fill={colors.stoolRed[500]} />
      {/* stool legs */}
      <path d="M14 37 10 60h6l3-23zM50 37l4 23h-6l-3-23z" fill={colors.stoolRed[600]} />
      <rect x="18" y="46" width="28" height="4" rx="2" fill={colors.stoolRed[600]} />
    </svg>
  );
}

export function Logo({ size = 40 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-2">
      <LogoMark size={size} />
      <span className="font-display text-2xl font-extrabold tracking-tight text-coffee-900">
        SIT<span className="text-lacquer-600">&amp;</span>Chill
      </span>
    </span>
  );
}
