'use client';

import { useEffect, useMemo, useState } from 'react';

const COLORS = ['var(--color-primary)', 'var(--color-blue)', 'var(--color-mango)', 'var(--color-lotus)', 'var(--color-success)'];

/** One-off confetti burst (hidden for reduced-motion users via CSS). */
export function Confetti({ pieces = 60, duration = 4500 }: { pieces?: number; duration?: number }) {
  const [done, setDone] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setDone(true), duration);
    return () => clearTimeout(timer);
  }, [duration]);
  const bits = useMemo(
    () =>
      Array.from({ length: pieces }, (_, i) => ({
        left: `${(i * 97) % 100}%`,
        color: COLORS[i % COLORS.length],
        delay: `${((i * 37) % 100) / 100}s`,
        dur: `${2.4 + ((i * 53) % 100) / 60}s`,
        drift: `${((i * 71) % 120) - 60}px`,
        round: i % 3 === 0,
      })),
    [pieces],
  );
  if (done) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {bits.map((b, i) => (
        <span
          key={i}
          className="confetti-piece"
          style={
            {
              left: b.left,
              background: b.color,
              borderRadius: b.round ? '999px' : undefined,
              '--delay': b.delay,
              '--dur': b.dur,
              '--drift': b.drift,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
