import { getOpenStatus } from '@sitchill/core';
import { Linking, ScrollView, Text, View } from 'react-native';
import { Button } from '@/components/Button';
import { PhinLoader } from '@/components/PhinLoader';
import { UberEatsButton } from '@/components/UberEatsButton';
import { useI18n } from '@/lib/i18n';
import { useTheme } from '@/lib/theme';
import { useStoreData } from '@/lib/useStoreData';

const WEEK = [1, 2, 3, 4, 5, 6, 0];

export default function Store() {
  const { t } = useI18n();
  const { c, s } = useTheme();
  const { store, settings } = useStoreData();
  if (!store || !settings) return <PhinLoader label={t('a11y.loading')} />;
  const open = getOpenStatus(new Date(), store.hours, store.timezone).isOpen;
  const query = store.latitude !== null && store.longitude !== null ? `${store.latitude},${store.longitude}` : `${store.addressLine1}, ${store.city}`;
  return (
    <ScrollView style={s.screen} contentContainerStyle={s.content}>
      <Text style={[s.body, s.bold, { color: open ? c.successInk : c.primaryInk }]}>● {open ? t('store.open') : t('store.closed')}</Text>
      <View style={s.card}>
        <Text style={s.h2} accessibilityRole="header">{t('store.address')}</Text>
        <Text style={s.body}>{store.name}{'\n'}{store.addressLine1}{'\n'}{store.city}, {store.province} {store.postalCode}</Text>
        <Text style={s.muted}>{t('store.addressPlaceholderNote')}</Text>
        <Button variant="blue" label={t('store.mapLink')} onPress={() => void Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`)} />
        <Button variant="secondary" label={store.phone} onPress={() => void Linking.openURL(`tel:${store.phone.replace(/[^\d+]/g, '')}`)} />
        <UberEatsButton url={settings.uberEatsUrl} />
      </View>
      <View style={s.card}>
        <Text style={s.h2} accessibilityRole="header">{t('store.hours')}</Text>
        {WEEK.map((d) => {
          const h = store.hours.find((x) => x.weekday === d);
          return (
            <View key={d} style={s.between}>
              <Text style={[s.body, s.bold]}>{t(`store.weekday.${d}` as 'store.weekday.0')}</Text>
              <Text style={s.body}>{h ? `${h.opens} – ${h.closes}` : t('store.closedAllDay')}</Text>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}
