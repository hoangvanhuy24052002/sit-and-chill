import { colors } from '@sitchill/ui';

/** Phin filter dripping into a glass: the app's loading indicator. */
export function PhinLoader({ label, size = 88 }: { label: string; size?: number }) {
  return (
    <div role="status" aria-live="polite" className="flex flex-col items-center gap-3">
      <svg width={size} height={size} viewBox="0 0 80 80" aria-hidden="true">
        {/* phin chamber + lid */}
        <rect x="24" y="8" width="32" height="6" rx="2" fill={colors.coffee[500]} />
        <path d="M26 14h28l-3 16H29z" fill={colors.coffee[300]} stroke={colors.coffee[700]} strokeWidth="1.5" />
        <rect x="16" y="30" width="48" height="4" rx="2" fill={colors.coffee[500]} />
        {/* drops */}
        <circle className="phin-drop" cx="40" cy="38" r="2.4" fill={colors.coffee[800]} />
        <circle className="phin-drop phin-drop-2" cx="40" cy="38" r="2.4" fill={colors.coffee[800]} />
        {/* glass */}
        <path d="M24 46h32l-3 30H27z" fill="none" stroke={colors.coffee[700]} strokeWidth="2" />
        <g clipPath="url(#glass)">
          <rect className="phin-fill" x="24" y="56" width="32" height="20" fill={colors.coffee[700]} />
          <rect x="24" y="70" width="32" height="6" fill={colors.cream[200]} />
        </g>
        <defs>
          <clipPath id="glass">
            <path d="M25 47h30l-3 28H28z" />
          </clipPath>
        </defs>
      </svg>
      <span className="text-coffee-600">{label}</span>
    </div>
  );
}
