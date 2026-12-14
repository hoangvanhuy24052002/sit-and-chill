import { categoryDisplayName, formatCAD, formatTime, getOpenStatus, itemDisplayName, trendingItems } from '@sitchill/core';
import { Link, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { FlatList, RefreshControl, ScrollView, Text, View } from 'react-native';
import { Button } from '@/components/Button';
import { CART_BAR_SPACE, CartBar } from '@/components/CartBar';
import { Chip } from '@/components/Chip';
import { ItemName } from '@/components/ItemName';
import { Mascot } from '@/components/Mascot';
import { MenuCard } from '@/components/MenuCard';
import { MenuImage } from '@/components/MenuImage';
import { PhinLoader } from '@/components/PhinLoader';
import { UberEatsButton } from '@/components/UberEatsButton';
import { useCart } from '@/lib/cart';
import { haptic } from '@/lib/haptics';
import { useI18n } from '@/lib/i18n';
import { useTheme } from '@/lib/theme';
import { loadUsuals, type Usual } from '@/lib/usuals';
import { useStoreData } from '@/lib/useStoreData';

const CATEGORY_EMOJI: Record<string, string> = { coffee: '☕', tea: '🍵', 'smoothies-juices': '🥭', soda: '🫧', snacks: '🍮' };

function greetingKey(h: number) {
  return h < 12 ? 'home.goodMorning' : h < 18 ? 'home.goodAfternoon' : 'home.goodEvening';
}

export default function Home() {
  const { t, locale } = useI18n();
  const { c, s } = useTheme();
  const cart = useCart();
  const { menu, settings, store, error, refreshing, reload } = useStoreData();
  const [usuals, setUsuals] = useState<Usual[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const status = store ? getOpenStatus(new Date(), store.hours, store.timezone) : null;

  useEffect(() => {
    loadUsuals().then(setUsuals, () => setUsuals([]));
  }, []);

  const trending = menu ? trendingItems(menu) : [];

  return (
    <View style={s.screen}>
      <ScrollView contentContainerStyle={[s.content, { paddingBottom: CART_BAR_SPACE }]} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={reload} />}>
        <View style={[s.card, { backgroundColor: c.mangoSoft, flexDirection: 'row', alignItems: 'center', gap: 8 }]}>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={[s.muted, s.bold]}>
              {t(greetingKey(new Date().getHours()))} <Text accessibilityElementsHidden>👋</Text>
            </Text>
            <Text style={s.h1} accessibilityRole="header">{t('home.sipping')}</Text>
            {settings?.onlineOrderingPaused ? (
              <Text style={[s.body, s.bold]}>● {t('store.paused')}</Text>
            ) : status ? (
              <Text style={[s.body, s.bold, { color: status.isOpen ? c.successInk : c.primaryInk }]}>
                ● {status.isOpen ? t('store.open') : t('store.closed')}
                {status.isOpen && status.closesAt && store ? ` · ${t('store.closesAt', { time: formatTime(status.closesAt, locale, store.timezone) })}` : ''}
              </Text>
            ) : null}
          </View>
          <Mascot size={96} />
        </View>
        <View style={{ gap: 8 }}>
          <Button label={t('home.orderPickup')} onPress={() => router.push('/menu')} />
          {settings && <UberEatsButton url={settings.uberEatsUrl} />}
        </View>
        {error && <Text style={s.error} accessibilityRole="alert">{t('errors.network')}</Text>}
        {!menu && !error && <PhinLoader label={t('a11y.loading')} />}

        {trending.length > 0 && (
          <View style={{ gap: 8 }}>
            <Text style={s.h2} accessibilityRole="header">
              {t('home.trending')} <Text accessibilityElementsHidden>🔥</Text>
            </Text>
            <FlatList
              horizontal
              data={trending}
              keyExtractor={(i) => i.id}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 12, paddingVertical: 4, paddingRight: 16 }}
              renderItem={({ item }) => <MenuCard item={item} compact onAdded={(n) => setToast(t('menu.quickAdded', { name: n }))} />}
            />
          </View>
        )}

        {usuals.length > 0 && (
          <View style={{ gap: 8 }}>
            <Text style={s.h2} accessibilityRole="header">
              {t('home.usuals')} <Text accessibilityElementsHidden>💛</Text>
            </Text>
            <Text style={s.muted}>{t('home.usualsHint')}</Text>
            {usuals.map((u) => {
              const name = itemDisplayName(u.snapshot, locale);
              return (
                <View key={`${u.itemId}-${u.snapshot.selectionSummary.en}`} style={[s.card, { flexDirection: 'row', gap: 12, alignItems: 'center' }]}>
                  <MenuImage url={u.snapshot.imageUrl} size={64} />
                  <View style={{ flex: 1, gap: 2 }}>
                    <ItemName name={name} />
                    <Text style={s.muted}>{u.snapshot.selectionSummary[locale]}</Text>
                    <Text style={s.price}>{formatCAD(u.snapshot.unitPriceCents, locale)}</Text>
                  </View>
                  <Button
                    label={t('home.orderAgain')}
                    variant="mango"
                    onPress={() => {
                      cart.add(u);
                      haptic.added();
                      setToast(t('home.addedAgain'));
                    }}
                  />
                </View>
              );
            })}
          </View>
        )}
        {toast && (
          <Text style={[s.body, s.bold, { color: c.successInk }]} accessibilityLiveRegion="polite">
            {toast}
          </Text>
        )}

        {menu && (
          <View style={{ gap: 8 }}>
            <Text style={s.h2} accessibilityRole="header">{t('home.browseCategories')}</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {menu
                .filter((cat) => cat.items.length > 0)
                .map((cat) => (
                  <Chip
                    key={cat.id}
                    role="button"
                    selected={false}
                    emoji={CATEGORY_EMOJI[cat.slug]}
                    label={categoryDisplayName(cat.name, locale).primary}
                    onPress={() => router.push({ pathname: '/menu', params: { category: cat.slug } })}
                  />
                ))}
            </View>
          </View>
        )}

        <View style={s.card}>
          <Text style={s.h2} accessibilityRole="header">{t('home.howItWorks')}</Text>
          {(['home.step1', 'home.step2', 'home.step3'] as const).map((k, i) => (
            <Text key={k} style={s.body}>
              {i + 1}. {t(k)}
            </Text>
          ))}
        </View>
        <Link href="/store" style={[s.body, s.bold, { color: c.blueInk, paddingVertical: 10 }]}>
          {t('nav.store')} →
        </Link>
      </ScrollView>
      <CartBar />
    </View>
  );
}
