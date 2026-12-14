'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCart } from '@/lib/cart/CartProvider';
import { useI18n } from '@/lib/i18n/client';
import { LanguageSwitcher } from './LanguageSwitcher';
import { Logo } from './Logo';
import { ThemeToggle } from './ThemeToggle';

export function Header() {
  const { t } = useI18n();
  const { count, hydrated } = useCart();
  const pathname = usePathname();
  const links = [
    { href: '/menu', label: t('nav.menu') },
    { href: '/store', label: t('nav.store') },
    { href: '/account', label: t('nav.account') },
  ];
  return (
    <header className="z-30 sm:sticky sm:top-0 border-b-4 border-primary bg-canvas/95 backdrop-blur">
      <a
        href="#main"
        className="sr-only-focusable absolute left-2 top-2 z-50 rounded bg-inverse px-4 py-2 text-on-inverse"
      >
        {t('a11y.skipToContent')}
      </a>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-2">
        <Link href="/" aria-label={`${t('app.name')}, ${t('nav.home')}`} className="rounded-lg">
          <Logo size={40} />
        </Link>
        <nav aria-label={t('a11y.mainNav')} className="order-3 w-full sm:order-none sm:w-auto">
          <ul className="flex items-center gap-1 overflow-x-auto">
            {links.map((l) => {
              const active = pathname === l.href || pathname.startsWith(`${l.href}/`);
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={active ? 'page' : undefined}
                    className={`inline-flex min-h-[44px] items-center rounded-full px-4 font-semibold ${
                      active ? 'bg-inverse text-on-inverse' : 'text-ink hover:bg-surface-alt'
                    }`}
                  >
                    {l.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="mr-1 flex items-center gap-1.5 sm:gap-2">
          <ThemeToggle compact />
          <LanguageSwitcher />
          <Link
            href="/cart"
            className="btn btn-primary relative"
            aria-label={t('a11y.cartCount', { count: hydrated ? count : 0 })}
            data-testid="cart-link"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 7h12l-1.4 13H7.4z" fill="none" stroke="currentColor" strokeWidth="2" />
              <path d="M9 7a3 3 0 0 1 6 0" fill="none" stroke="currentColor" strokeWidth="2" />
            </svg>
            <span aria-hidden="true" className="hidden min-[400px]:inline">{t('nav.cart')}</span>
            {hydrated && count > 0 && (
              <span
                aria-hidden="true"
                className="absolute -right-1 -top-1 grid h-6 min-w-6 place-items-center rounded-full border-2 border-canvas bg-mango px-1 text-xs font-extrabold text-on-mango"
              >
                {count}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}
