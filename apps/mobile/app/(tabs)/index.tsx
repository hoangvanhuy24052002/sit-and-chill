import { getOpenStatus, formatTime } from '@sitchill/core';
import { Link, router } from 'expo-router';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { Button } from '@/components/Button';
import { LanguagePicker } from '@/components/LanguagePicker';
import { PhinLoader } from '@/components/PhinLoader';
import { UberEatsButton } from '@/components/UberEatsButton';
import { useI18n } from '@/lib/i18n';
import { colors, s } from '@/lib/theme';
import { useStoreData } from '@/lib/useStoreData';

export default function Home() {
  const { t, locale } = useI18n();
  const { settings, store, error, refreshing, reload } = useStoreData();
  const status = store ? getOpenStatus(new Date(), store.hours, store.timezone) : null;

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.content} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={reload} />}>
      <View style={[s.card, { backgroundColor: colors.cream[100], borderWidth: 2, borderColor: colors.cream[300] }]}>
        <Text style={s.h1} accessibilityRole="header">{t('app.tagline')}</Text>
        <Text style={s.body}>{t('app.subtagline')}</Text>
        {settings?.onlineOrderingPaused ? (
          <Text style={[s.body, s.bold, { color: colors.coffee[800] }]}>● {t('store.paused')}</Text>
        ) : status ? (
          <Text style={[s.body, s.bold, { color: status.isOpen ? colors.bamboo[700] : colors.lacquer[700] }]}>
            ● {status.isOpen ? t('store.open') : t('store.closed')}
            {status.isOpen && status.closesAt && store ? ` · ${t('store.closesAt', { time: formatTime(status.closesAt, locale, store.timezone) })}` : ''}
          </Text>
        ) : null}
        <View style={{ gap: 8, marginTop: 8 }}>
          <Button label={t('home.orderPickup')} onPress={() => router.push('/menu')} />
          {settings && <UberEatsButton url={settings.uberEatsUrl} />}
        </View>
      </View>
      {error && <Text style={s.error} accessibilityRole="alert">{t('errors.network')}</Text>}
      {!settings && !error && <PhinLoader label={t('a11y.loading')} />}
      <View style={s.card}>
        <Text style={s.h2} accessibilityRole="header">{t('home.howItWorks')}</Text>
        {(['home.step1', 'home.step2', 'home.step3'] as const).map((k, i) => (
          <Text key={k} style={s.body}>{i + 1}. {t(k)}</Text>
        ))}
      </View>
      <View style={s.card}>
        <Text style={s.h2} accessibilityRole="header">{t('a11y.language')}</Text>
        <LanguagePicker />
      </View>
      <Link href="/store" style={[s.body, { color: colors.stoolBlue[600], fontWeight: '600' }]}>{t('nav.store')} →</Link>
    </ScrollView>
  );
}
