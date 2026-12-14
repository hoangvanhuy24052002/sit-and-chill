import { PhinLoader } from '@/components/PhinLoader';
import { getT } from '@/lib/i18n/server';

/**
 * Shown instantly while a staff page (Board / Menu / Settings) loads, so tapping a
 * tab never looks frozen. Next.js also uses it to prefetch the staff tabs.
 */
export default async function StaffLoading() {
  const { t } = await getT();
  return <PhinLoader label={t('a11y.loading')} />;
}
