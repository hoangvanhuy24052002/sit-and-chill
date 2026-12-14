import type { Metadata } from 'next';
import Link from 'next/link';
import { StaffNav } from '@/components/staff/StaffNav';
import { StaffRoleProvider } from '@/components/staff/StaffRole';
import { getStaffRole } from '@/lib/api/auth';
import { getT } from '@/lib/i18n/server';
import { createCookieClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Staff', robots: { index: false } };

export default async function StaffLayout({ children }: { children: React.ReactNode }) {
  const { t } = await getT();
  const supabase = await createCookieClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) {
    return (
      <div className="card mx-auto max-w-md space-y-4 p-8 text-center">
        <h1 className="text-3xl font-extrabold">{t('staff.title')}</h1>
        <p>{t('staff.signInRequired')}</p>
        <Link href="/account?next=/staff" className="btn btn-primary">
          {t('account.signIn')}
        </Link>
      </div>
    );
  }
  const role = await getStaffRole(data.user.id);
  if (!role) {
    return (
      <div role="alert" className="card mx-auto max-w-md p-8 text-center">
        {t('staff.notStaff')}
      </div>
    );
  }
  return (
    <StaffRoleProvider role={role}>
      <div className="space-y-6">
        <StaffNav role={role} />
        {children}
      </div>
    </StaffRoleProvider>
  );
}
