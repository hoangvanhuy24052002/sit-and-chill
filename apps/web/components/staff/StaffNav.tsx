'use client';

import type { StaffRole } from '@sitchill/core';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useI18n } from '@/lib/i18n/client';

export function StaffNav({ role }: { role: StaffRole }) {
  const { t } = useI18n();
  const pathname = usePathname();
  const tabs = [
    { href: '/staff', label: t('staff.board') },
    { href: '/staff/menu', label: t('staff.menu') },
    { href: '/staff/settings', label: t('staff.settings') },
  ];
  return (
    <nav aria-label={t('staff.title')} className="flex flex-wrap items-center justify-between gap-3">
      <ul className="flex gap-2">
        {tabs.map((tab) => (
          <li key={tab.href}>
            <Link
              href={tab.href}
              aria-current={pathname === tab.href ? 'page' : undefined}
              className={`inline-flex min-h-[44px] items-center rounded-full px-5 text-lg font-semibold ${
                pathname === tab.href ? 'bg-coffee-900 text-cream-50' : 'bg-white text-coffee-800 hover:bg-cream-200'
              }`}
            >
              {tab.label}
            </Link>
          </li>
        ))}
      </ul>
      <span className="rounded-full bg-stool-blue-100 px-3 py-1 text-sm font-semibold text-stool-blue-600">{role}</span>
    </nav>
  );
}
