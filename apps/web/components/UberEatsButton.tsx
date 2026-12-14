import { getUberEatsLink, type Translate } from '@sitchill/core';

/**
 * "Order on Uber Eats". Reads `settings.uber_eats_url`: while empty it renders a
 * focusable, clearly-disabled "Coming soon" button that does nothing; once staff
 * enter an https URL it opens Uber Eats in a new tab. No Uber API integration.
 */
export function UberEatsButton({ url, t, className = '' }: { url: string; t: Translate; className?: string }) {
  const link = getUberEatsLink(url);
  const icon = (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 7h13l-1.5 9h-10z" fill="currentColor" opacity="0.85" />
      <circle cx="7" cy="19" r="1.8" fill="currentColor" />
      <circle cx="14" cy="19" r="1.8" fill="currentColor" />
      <path d="M16 9h3l2 4" stroke="currentColor" strokeWidth="2" fill="none" />
    </svg>
  );
  if (link.state === 'coming_soon') {
    return (
      <button
        type="button"
        aria-disabled="true"
        data-testid="uber-eats-button"
        data-state="coming-soon"
        className={`btn border-2 border-dashed border-coffee-500 bg-transparent text-coffee-700 ${className}`}
      >
        {icon}
        {t('uber.comingSoon')}
      </button>
    );
  }
  return (
    <a
      href={link.href}
      target="_blank"
      rel="noopener noreferrer"
      data-testid="uber-eats-button"
      data-state="active"
      className={`btn bg-bamboo-700 text-white hover:bg-coffee-900 ${className}`}
    >
      {icon}
      {t('uber.order')}
      <span className="sr-only"> {t('uber.opensNewTab')}</span>
    </a>
  );
}
