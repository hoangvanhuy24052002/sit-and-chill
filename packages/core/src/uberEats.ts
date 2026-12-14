export type UberEatsLink = { state: 'coming_soon' } | { state: 'active'; href: string };

export function isHttpsUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.hostname.includes('.');
  } catch {
    return false;
  }
}

/**
 * State of the "Order on Uber Eats" button. Empty (the default) or an invalid URL
 * renders a disabled "Coming soon" button; a valid https URL opens externally.
 */
export function getUberEatsLink(url: string | null | undefined): UberEatsLink {
  const trimmed = (url ?? '').trim();
  if (!trimmed || !isHttpsUrl(trimmed)) return { state: 'coming_soon' };
  return { state: 'active', href: trimmed };
}
