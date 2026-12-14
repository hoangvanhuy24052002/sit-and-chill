import type { DayHours } from './types.ts';

export interface ZonedParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  /** 0 = Sunday */
  weekday: number;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const formatterCache = new Map<string, Intl.DateTimeFormat>();

function formatter(tz: string): Intl.DateTimeFormat {
  let f = formatterCache.get(tz);
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      weekday: 'short',
    });
    formatterCache.set(tz, f);
  }
  return f;
}

/** Wall-clock parts of `date` in time zone `tz`. */
export function zonedParts(date: Date, tz: string): ZonedParts & { second: number } {
  const parts = Object.fromEntries(
    formatter(tz)
      .formatToParts(date)
      .map((p) => [p.type, p.value]),
  );
  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    hour: Number(parts.hour),
    minute: Number(parts.minute),
    second: Number(parts.second),
    weekday: WEEKDAYS.indexOf(String(parts.weekday)),
  };
}

function offsetMs(date: Date, tz: string): number {
  const p = zonedParts(date, tz);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return asUtc - Math.floor(date.getTime() / 1000) * 1000;
}

/** Converts a wall-clock time in `tz` to the corresponding instant. */
export function zonedTimeToUtc(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  tz: string,
): Date {
  const guess = Date.UTC(year, month - 1, day, hour, minute);
  let result = guess - offsetMs(new Date(guess), tz);
  // Second pass handles instants near a DST transition.
  result = guess - offsetMs(new Date(result), tz);
  return new Date(result);
}

/** Business date ("YYYY-MM-DD") in the store's time zone — pickup numbers reset on this. */
export function businessDate(date: Date, tz: string): string {
  const p = zonedParts(date, tz);
  return `${p.year}-${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}`;
}

export function parseHHmm(value: string): { hour: number; minute: number } {
  const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value);
  if (!m) throw new Error(`Invalid time "${value}", expected HH:mm`);
  return { hour: Number(m[1]), minute: Number(m[2]) };
}

export function toMinutes(value: string): number {
  const { hour, minute } = parseHHmm(value);
  return hour * 60 + minute;
}

interface OpeningWindow {
  opens: Date;
  closes: Date;
}

/** Opening window for the calendar day `dayOffset` days after `now` (store-local). */
function windowForDay(now: Date, hours: DayHours[], tz: string, dayOffset: number): OpeningWindow | null {
  const today = zonedParts(now, tz);
  // Use noon UTC of the local date to safely step whole days.
  const base = new Date(Date.UTC(today.year, today.month - 1, today.day + dayOffset, 12));
  const y = base.getUTCFullYear();
  const mo = base.getUTCMonth() + 1;
  const d = base.getUTCDate();
  const weekday = base.getUTCDay();
  const day = hours.find((h) => h.weekday === weekday);
  if (!day) return null;
  const o = parseHHmm(day.opens);
  const c = parseHHmm(day.closes);
  return {
    opens: zonedTimeToUtc(y, mo, d, o.hour, o.minute, tz),
    closes: zonedTimeToUtc(y, mo, d, c.hour, c.minute, tz),
  };
}

export interface OpenStatus {
  isOpen: boolean;
  /** When the current opening window ends (if open). */
  closesAt: Date | null;
  /** Next opening time within a week (if closed). */
  nextOpensAt: Date | null;
}

export function getOpenStatus(now: Date, hours: DayHours[], tz: string): OpenStatus {
  const today = windowForDay(now, hours, tz, 0);
  if (today && now >= today.opens && now < today.closes) {
    return { isOpen: true, closesAt: today.closes, nextOpensAt: null };
  }
  for (let offset = 0; offset <= 7; offset++) {
    const w = windowForDay(now, hours, tz, offset);
    if (w && w.opens > now) return { isOpen: false, closesAt: null, nextOpensAt: w.opens };
  }
  return { isOpen: false, closesAt: null, nextOpensAt: null };
}

export function isOpenAt(date: Date, hours: DayHours[], tz: string): boolean {
  return getOpenStatus(date, hours, tz).isOpen;
}

export interface SlotOptions {
  intervalMinutes: number;
  leadMinutes: number;
  /** How many calendar days to offer (1 = today only). */
  days?: number;
}

/**
 * Scheduled pickup slots: aligned to `intervalMinutes`, at least `leadMinutes` from now,
 * and strictly before closing time.
 */
export function getPickupSlots(
  now: Date,
  hours: DayHours[],
  tz: string,
  { intervalMinutes, leadMinutes, days = 2 }: SlotOptions,
): Date[] {
  const step = intervalMinutes * 60_000;
  const earliest = now.getTime() + leadMinutes * 60_000;
  const slots: Date[] = [];
  for (let offset = 0; offset < days; offset++) {
    const w = windowForDay(now, hours, tz, offset);
    if (!w) continue;
    // Slots are aligned to the opening time (e.g. 07:30, 07:45 …).
    let t = w.opens.getTime();
    if (t < earliest) t += Math.ceil((earliest - t) / step) * step;
    for (; t < w.closes.getTime(); t += step) slots.push(new Date(t));
  }
  return slots;
}

export type PickupValidation =
  | { ok: true; pickupAt: Date }
  | { ok: false; reason: 'CLOSED' | 'INVALID_SLOT' };

/** Validates a requested pickup on the server. ASAP requires the store to be open now. */
export function validatePickup(
  request: { type: 'asap' } | { type: 'scheduled'; at: Date },
  now: Date,
  hours: DayHours[],
  tz: string,
  opts: SlotOptions,
): PickupValidation {
  if (request.type === 'asap') {
    const status = getOpenStatus(now, hours, tz);
    if (!status.isOpen) return { ok: false, reason: 'CLOSED' };
    const ready = new Date(now.getTime() + opts.leadMinutes * 60_000);
    // If the lead time spills past closing, still accept: order was placed while open.
    return { ok: true, pickupAt: ready };
  }
  const match = getPickupSlots(now, hours, tz, opts).find(
    (s) => s.getTime() === request.at.getTime(),
  );
  return match ? { ok: true, pickupAt: match } : { ok: false, reason: 'INVALID_SLOT' };
}
