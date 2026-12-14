import { PhinLoader } from '@/components/PhinLoader';
import { getT } from '@/lib/i18n/server';

/**
 * Shown instantly while any page loads (Menu, Visit us, About…), so a tap never looks
 * ignored. It also lets Next.js prefetch the page shell for links in view.
 */
export default async function Loading() {
  const { t } = await getT();
  return <PhinLoader label={t('a11y.loading')} />;
}
