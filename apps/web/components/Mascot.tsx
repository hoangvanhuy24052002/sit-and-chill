/**
 * "Phin", the SIT&Chill mascot: an original cartoon iced-coffee cup with a
 * little plastic-stool-red straw. Moods: happy (success), sleepy (empty), wink.
 */
export function Mascot({
  mood = 'happy',
  size = 120,
  className = '',
}: {
  mood?: 'happy' | 'sleepy' | 'wink';
  size?: number;
  className?: string;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true" className={`bob ${className}`}>
      {/* straw */}
      <path d="M72 6 L64 34" className="stroke-primary" strokeWidth="7" strokeLinecap="round" />
      {/* lid */}
      <rect x="28" y="30" width="64" height="12" rx="6" className="fill-surface-alt stroke-ink" strokeWidth="3" />
      {/* cup */}
      <path d="M32 42 h56 l-7 62 a8 8 0 0 1 -8 7 h-26 a8 8 0 0 1 -8 -7z" className="fill-surface stroke-ink" strokeWidth="3" />
      {/* coffee + condensed milk layers */}
      <path d="M35.5 60 h49 l-4.6 42 a5 5 0 0 1 -5 4.4 h-29.8 a5 5 0 0 1 -5 -4.4z" className="fill-muted" />
      <path d="M38.3 86 h43.4 l-1.7 16 a5 5 0 0 1 -5 4.4 h-29.8 a5 5 0 0 1 -5 -4.4z" className="fill-mango" />
      {/* ice cubes */}
      <rect x="44" y="62" width="12" height="12" rx="3" className="fill-surface" opacity="0.7" transform="rotate(-12 50 68)" />
      <rect x="64" y="66" width="11" height="11" rx="3" className="fill-surface" opacity="0.7" transform="rotate(10 69 71)" />
      {/* face */}
      {mood === 'sleepy' ? (
        <>
          <path d="M46 52 q4 3 8 0" className="stroke-ink" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M66 52 q4 3 8 0" className="stroke-ink" strokeWidth="3" fill="none" strokeLinecap="round" />
          <circle cx="60" cy="60" r="2.5" className="fill-ink" />
        </>
      ) : (
        <>
          <circle cx="50" cy="51" r="3.6" className="fill-ink" />
          {mood === 'wink' ? (
            <path d="M66 51 q4 -4 8 0" className="stroke-ink" strokeWidth="3" fill="none" strokeLinecap="round" />
          ) : (
            <circle cx="70" cy="51" r="3.6" className="fill-ink" />
          )}
          <path d="M53 57 q7 7 14 0" className="stroke-ink" strokeWidth="3" fill="none" strokeLinecap="round" />
        </>
      )}
      {/* cheeks */}
      <circle cx="44" cy="57" r="3.5" className="fill-lotus" opacity="0.8" />
      <circle cx="76" cy="57" r="3.5" className="fill-lotus" opacity="0.8" />
    </svg>
  );
}
