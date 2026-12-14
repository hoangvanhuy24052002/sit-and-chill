import { getUberEatsLink } from '@sitchill/core';
import { Linking } from 'react-native';
import { useI18n } from '@/lib/i18n';
import { Button } from './Button';

/** Disabled "Coming soon" while settings.uber_eats_url is empty; otherwise opens it externally. */
export function UberEatsButton({ url }: { url: string }) {
  const { t } = useI18n();
  const link = getUberEatsLink(url);
  if (link.state === 'coming_soon') return <Button label={t('uber.comingSoon')} variant="ghost" disabled />;
  return (
    <Button
      label={t('uber.order')}
      variant="secondary"
      accessibilityHint={t('uber.opensNewTab')}
      onPress={() => void Linking.openURL(link.href)}
    />
  );
}
