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
                pathname === tab.href ? 'bg-inverse text-on-inverse' : 'bg-surface text-ink hover:bg-surface-alt'
              }`}
            >
              {tab.label}
            </Link>
          </li>
        ))}
      </ul>
      <span className="rounded-full bg-blue-soft px-3 py-1 text-sm font-semibold text-blue-ink">{role}</span>
    </nav>
  );
}
