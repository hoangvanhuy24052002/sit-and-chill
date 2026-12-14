'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useId, useState } from 'react';
import { useCart } from '@/lib/cart/CartProvider';
import { useI18n } from '@/lib/i18n/client';
import { useSession } from '@/lib/useSession';
import { LanguageSwitcher } from './LanguageSwitcher';
import { Logo } from './Logo';
import { ThemeToggle } from './ThemeToggle';

const pill =
  'inline-flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3 text-[15px] font-bold transition-colors sm:px-4 sm:text-base';
const outlinePill = `${pill} border-2 border-line-strong bg-surface text-ink hover:bg-surface-alt`;
const filledPill = `${pill} bg-primary text-on-primary shadow-pop hover:bg-primary-hover`;

function UserIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" strokeWidth="2" />
      <path
        d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Sticky header: logo (home), main nav (Menu · Visit us · About), then at the far right
 * Cart and either "Sign in" + "Join now" (signed out) or the Account pill (+ Staff).
 * Below `md` the nav, theme and language collapse into a menu button; Cart and the
 * account buttons stay visible.
 */
export function Header() {
  const { t } = useI18n();
  const { count, hydrated } = useCart();
  const session = useSession();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const panelId = useId();

  // Close the mobile menu after navigating.
  useEffect(() => setOpen(false), [pathname]);

  const links = [
    { href: '/menu', label: t('nav.menu') },
    { href: '/store', label: t('nav.store') },
    { href: '/about', label: t('nav.about') },
  ];
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const navLink = (l: { href: string; label: string }, mobile = false) => (
    <Link
      href={l.href}
      aria-current={isActive(l.href) ? 'page' : undefined}
      className={`inline-flex min-h-[44px] items-center rounded-full px-4 font-semibold ${
        mobile ? 'w-full text-lg' : ''
      } ${isActive(l.href) ? 'bg-inverse text-on-inverse' : 'text-ink hover:bg-surface-alt'}`}
    >
      {l.label}
    </Link>
  );

  const signedIn = session.ready && session.user;
  const accountButtons = !session.ready ? (
    <span aria-hidden="true" className="inline-block h-11 w-24" />
  ) : signedIn ? (
    <>
      {session.role && (
        <Link
          href="/staff"
          className={`${outlinePill} hidden lg:inline-flex`}
          aria-current={isActive('/staff') ? 'page' : undefined}
        >
          {t('nav.staff')}
        </Link>
      )}
      <Link
        href="/account"
        className={`${outlinePill} max-w-[9.5rem]`}
        aria-label={
          session.firstName ? t('nav.accountFor', { name: session.firstName }) : undefined
        }
        aria-current={isActive('/account') ? 'page' : undefined}
        data-testid="header-account"
      >
        <UserIcon />
        <span className="truncate">{session.firstName ?? t('nav.account')}</span>
      </Link>
    </>
  ) : (
    <>
      <Link href="/account?mode=signin" className={outlinePill} data-testid="header-sign-in">
        {t('nav.signIn')}
      </Link>
      <Link href="/account?mode=signup" className={filledPill} data-testid="header-join">
        {t('nav.joinNow')}
      </Link>
    </>
  );

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-canvas/95 backdrop-blur supports-[backdrop-filter]:bg-canvas/85">
      <a
        href="#main"
        className="sr-only-focusable absolute left-2 top-2 z-50 rounded bg-inverse px-4 py-2 text-on-inverse"
      >
        {t('a11y.skipToContent')}
      </a>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-2 gap-y-2 px-3 py-2 sm:gap-x-3 sm:px-4">
        <Link
          href="/"
          aria-label={`${t('app.name')}, ${t('nav.home')}`}
          className="shrink-0 rounded-xl"
        >
          <Logo size={40} compact />
        </Link>

        <nav aria-label={t('a11y.mainNav')} className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {links.map((l) => (
              <li key={l.href}>{navLink(l)}</li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto hidden items-center gap-1.5 lg:flex">
          <ThemeToggle compact />
          <LanguageSwitcher />
        </div>
        <Link
          href="/cart"
          className={`${outlinePill} relative ml-auto !px-3 lg:ml-0`}
          aria-label={t('a11y.cartCount', { count: hydrated ? count : 0 })}
          aria-current={isActive('/cart') ? 'page' : undefined}
          data-testid="cart-link"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 7h12l-1.4 13H7.4z" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M9 7a3 3 0 0 1 6 0" fill="none" stroke="currentColor" strokeWidth="2" />
          </svg>
          <span aria-hidden="true" className="hidden xl:inline">
            {t('nav.cart')}
          </span>
          {hydrated && count > 0 && (
            <span
              key={count}
              aria-hidden="true"
              className="bounce-pop absolute -right-1.5 -top-1.5 grid h-6 min-w-6 place-items-center rounded-full border-2 border-canvas bg-primary px-1 text-xs font-extrabold text-on-primary"
            >
              {count}
            </span>
          )}
        </Link>
        {/* Sign in + Join now (or Account): next to Cart; own full-width row below 480px. */}
        <div className="order-last flex w-full items-center gap-2 *:flex-1 min-[480px]:order-none min-[480px]:w-auto min-[480px]:*:flex-none">
          {accountButtons}
        </div>
        <button
          type="button"
          className={`${outlinePill} !px-2.5 lg:hidden`}
          aria-expanded={open}
          aria-controls={panelId}
          data-testid="header-menu-button"
          aria-label={open ? t('nav.closeMenu') : t('nav.openMenu')}
          onClick={() => setOpen((o) => !o)}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
            {open ? (
              <path
                d="M6 6l12 12M18 6 6 18"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            ) : (
              <path
                d="M4 7h16M4 12h16M4 17h16"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            )}
          </svg>
        </button>
      </div>

      <div id={panelId} className="lg:hidden">
        {open && (
          <div className="mx-auto max-w-6xl space-y-3 border-t border-line px-4 py-3">
            <nav aria-label={t('a11y.mainNav')}>
              <ul className="space-y-1">
                {links.map((l) => (
                  <li key={l.href}>{navLink(l, true)}</li>
                ))}
                {signedIn && session.role && (
                  <li>{navLink({ href: '/staff', label: t('nav.staff') }, true)}</li>
                )}
              </ul>
            </nav>
            <div className="flex flex-wrap items-center gap-2">
              <ThemeToggle compact />
              <LanguageSwitcher />
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
