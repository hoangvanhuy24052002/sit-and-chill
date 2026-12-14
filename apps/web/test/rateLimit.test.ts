import { describe, expect, it } from 'vitest';
import { rateLimit } from '@/lib/api/rateLimit';

describe('rateLimit', () => {
  it('allows up to the limit within the window, then blocks, then recovers', () => {
    const key = `t-${Math.random()}`;
    expect([1, 2, 3].map(() => rateLimit(key, 3, 1000, 0))).toEqual([true, true, true]);
    expect(rateLimit(key, 3, 1000, 500)).toBe(false);
    expect(rateLimit(key, 3, 1000, 1500)).toBe(true);
  });
});
