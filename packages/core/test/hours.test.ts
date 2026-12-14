import { describe, expect, it } from 'vitest';
import {
  businessDate,
  getOpenStatus,
  getPickupSlots,
  validatePickup,
  zonedParts,
  zonedTimeToUtc,
  type DayHours,
} from '../src/index.ts';

const TZ = 'America/Vancouver';
// Open 08:00–18:00 every day except Monday (closed).
const HOURS: DayHours[] = [0, 2, 3, 4, 5, 6].map((weekday) => ({
  weekday,
  opens: '08:00',
  closes: '18:00',
}));

// Instants are built from Pacific wall-clock values and asserted as wall-clock values, so
// the tests hold whatever UTC offset is in force (BC's clock policy comes from IANA tzdata).
const local = (y: number, mo: number, d: number, h: number, mi: number) =>
  zonedTimeToUtc(y, mo, d, h, mi, TZ);
const wall = (date: Date | null | undefined) => {
  if (!date) return null;
  const p = zonedParts(date, TZ);
  const pad = (n: number) => String(n).padStart(2, '0');
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][p.weekday];
  return `${day} ${pad(p.hour)}:${pad(p.minute)}`;
};
// 2026-12-13 is a Sunday, 2026-12-14 Monday (closed), 2026-12-15 Tuesday.

describe('time zone helpers', () => {
  it('converts Pacific wall time to UTC in PST (UTC-8) and PDT (UTC-7)', () => {
    expect(zonedTimeToUtc(2026, 1, 15, 8, 0, TZ).toISOString()).toBe('2026-01-15T16:00:00.000Z');
    expect(zonedTimeToUtc(2026, 7, 15, 8, 0, TZ).toISOString()).toBe('2026-07-15T15:00:00.000Z');
  });

  it('handles the spring-forward day', () => {
    // 2026-03-08: clocks jump 02:00 → 03:00 in Vancouver.
    expect(zonedTimeToUtc(2026, 3, 8, 8, 0, TZ).toISOString()).toBe('2026-03-08T15:00:00.000Z');
  });

  it('round-trips wall time', () => {
    expect(wall(local(2026, 12, 13, 22, 30))).toBe('Sun 22:30');
  });

  it('business date follows Pacific time, not UTC', () => {
    const lateSunday = local(2026, 12, 13, 23, 30);
    expect(lateSunday.toISOString().slice(0, 10)).toBe('2026-12-14'); // already Monday in UTC
    expect(businessDate(lateSunday, TZ)).toBe('2026-12-13');
    expect(businessDate(local(2026, 12, 14, 0, 30), TZ)).toBe('2026-12-14');
  });
});

describe('getOpenStatus', () => {
  it('is open during hours', () => {
    const s = getOpenStatus(local(2026, 12, 13, 10, 0), HOURS, TZ);
    expect(s.isOpen).toBe(true);
    expect(wall(s.closesAt)).toBe('Sun 18:00');
  });

  it('is closed after hours and finds the next opening, skipping closed Monday', () => {
    const s = getOpenStatus(local(2026, 12, 13, 19, 0), HOURS, TZ);
    expect(s.isOpen).toBe(false);
    expect(wall(s.nextOpensAt)).toBe('Tue 08:00');
  });

  it('closing time is exclusive', () => {
    expect(getOpenStatus(local(2026, 12, 13, 18, 0), HOURS, TZ).isOpen).toBe(false);
    expect(getOpenStatus(local(2026, 12, 13, 17, 59), HOURS, TZ).isOpen).toBe(true);
  });
});

describe('pickup slots', () => {
  const opts = { intervalMinutes: 15, leadMinutes: 10, days: 1 };

  it('starts after the lead time, aligned to the interval, ends before closing', () => {
    // 17:12 → earliest 17:22 → first slot 17:30
    const slots = getPickupSlots(local(2026, 12, 13, 17, 12), HOURS, TZ, opts);
    expect(slots.map(wall)).toEqual(['Sun 17:30', 'Sun 17:45']);
  });

  it('before opening offers the full day', () => {
    const slots = getPickupSlots(local(2026, 12, 13, 6, 0), HOURS, TZ, opts);
    expect(wall(slots[0])).toBe('Sun 08:00');
    expect(wall(slots.at(-1))).toBe('Sun 17:45');
    expect(slots).toHaveLength(40);
  });

  it('offers no slots on a closed day', () => {
    expect(getPickupSlots(local(2026, 12, 14, 10, 0), HOURS, TZ, opts)).toEqual([]);
  });

  it('includes the next day when days = 2', () => {
    // Sunday too late, Monday closed → nothing.
    expect(getPickupSlots(local(2026, 12, 13, 17, 50), HOURS, TZ, { ...opts, days: 2 })).toEqual(
      [],
    );
    const fromMonday = getPickupSlots(local(2026, 12, 14, 19, 0), HOURS, TZ, { ...opts, days: 2 });
    expect(wall(fromMonday[0])).toBe('Tue 08:00');
  });
});

describe('validatePickup', () => {
  const opts = { intervalMinutes: 15, leadMinutes: 10, days: 2 };
  const now = local(2026, 12, 13, 10, 0);
  const scheduled = (at: Date) => validatePickup({ type: 'scheduled', at }, now, HOURS, TZ, opts);

  it('accepts ASAP while open and computes the ready time', () => {
    const v = validatePickup({ type: 'asap' }, now, HOURS, TZ, opts);
    expect(v.ok && wall(v.pickupAt)).toBe('Sun 10:10');
  });

  it('rejects ASAP while closed', () => {
    expect(validatePickup({ type: 'asap' }, local(2026, 12, 14, 10, 0), HOURS, TZ, opts)).toEqual({
      ok: false,
      reason: 'CLOSED',
    });
  });

  it('accepts only real slots', () => {
    expect(scheduled(local(2026, 12, 13, 11, 0)).ok).toBe(true);
    expect(scheduled(local(2026, 12, 13, 11, 7))).toEqual({ ok: false, reason: 'INVALID_SLOT' });
    expect(scheduled(local(2026, 12, 13, 18, 30)).ok).toBe(false); // after closing
    expect(scheduled(local(2026, 12, 13, 10, 0)).ok).toBe(false); // inside lead time
  });
});
