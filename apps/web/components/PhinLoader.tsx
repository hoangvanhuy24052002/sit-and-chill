/** Phin filter dripping into a glass: the app's loading indicator (works in both themes). */
export function PhinLoader({ label, size = 88 }: { label: string; size?: number }) {
  return (
    <div role="status" aria-live="polite" className="flex flex-col items-center gap-3 py-4">
      <svg width={size} height={size} viewBox="0 0 80 80" aria-hidden="true">
        {/* phin chamber + lid */}
        <rect x="24" y="8" width="32" height="6" rx="2" className="fill-muted" />
        <path d="M26 14h28l-3 16H29z" className="fill-surface-alt stroke-ink" strokeWidth="2" />
        <rect x="16" y="30" width="48" height="4" rx="2" className="fill-muted" />
        {/* drops */}
        <circle className="phin-drop fill-ink" cx="40" cy="38" r="2.6" />
        <circle className="phin-drop phin-drop-2 fill-ink" cx="40" cy="38" r="2.6" />
        {/* glass */}
        <path d="M24 46h32l-3 30H27z" fill="none" className="stroke-ink" strokeWidth="2.5" />
        <g clipPath="url(#phin-glass)">
          <rect className="phin-fill fill-muted" x="24" y="56" width="32" height="20" />
          <rect x="24" y="70" width="32" height="6" className="fill-mango" />
        </g>
        <defs>
          <clipPath id="phin-glass">
            <path d="M25 47h30l-3 28H28z" />
          </clipPath>
        </defs>
      </svg>
      <span className="font-semibold text-muted">{label}</span>
    </div>
  );
}
