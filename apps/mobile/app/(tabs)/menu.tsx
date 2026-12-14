import { categoryDisplayName, filterItems } from '@sitchill/core';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  RefreshControl,
  ScrollView,
  SectionList,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { CART_BAR_SPACE, CartBar } from '@/components/CartBar';
import { Chip } from '@/components/Chip';
import { Mascot } from '@/components/Mascot';
import { MenuCard } from '@/components/MenuCard';
import { PhinLoader } from '@/components/PhinLoader';
import { UberEatsButton } from '@/components/UberEatsButton';
import { useI18n } from '@/lib/i18n';
import { useTheme } from '@/lib/theme';
import { useStoreData } from '@/lib/useStoreData';

const ALL = 'all';
const GAP = 12;
const PAD = 16;

/** Same breakpoints as the web grid: 1 col < 360, 2 on phones, 3 on small tablets, 4 on large. */
function columnsFor(width: number) {
  if (width < 360) return 1;
  if (width >= 1024) return 4;
  if (width >= 700) return 3;
  return 2;
}

function chunk<T>(items: T[], size: number): T[][] {
  const rows: T[][] = [];
  for (let i = 0; i < items.length; i += size) rows.push(items.slice(i, i + size));
  return rows;
}

export default function Menu() {
  const { t, locale } = useI18n();
  const { c, s } = useTheme();
  const params = useLocalSearchParams<{ category?: string }>();
  const { menu, settings, error, refreshing, reload } = useStoreData();
  const [tab, setTab] = useState<string>(params.category ?? ALL);
  const [vegan, setVegan] = useState(false);
  const [noCaffeine, setNoCaffeine] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const { width } = useWindowDimensions();
  const cols = columnsFor(width);
  const cardWidth = Math.floor((width - PAD * 2 - GAP * (cols - 1)) / cols);

  // Home's category chips open the menu on that tab.
  useEffect(() => {
    if (params.category) setTab(params.category);
  }, [params.category]);

  const sections = useMemo(
    () =>
      (menu ?? [])
        .filter((cat) => tab === ALL || cat.slug === tab)
        .map((cat) => ({
          key: cat.id,
          name: categoryDisplayName(cat.name, locale),
          data: chunk(filterItems(cat.items, { vegan, noCaffeine }), cols),
        }))
        .filter((sec) => sec.data.length > 0),
    [menu, tab, vegan, noCaffeine, locale, cols],
  );

  if (!menu)
    return error ? (
      <Text style={[s.error, { margin: 16 }]}>{t('errors.network')}</Text>
    ) : (
      <PhinLoader label={t('a11y.loading')} />
    );

  const header = (
    <View style={{ gap: 10, paddingBottom: 8 }}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        accessibilityRole="tablist"
        contentContainerStyle={{ gap: 8, paddingVertical: 2 }}
      >
        <Chip
          role="tab"
          label={t('menu.all')}
          selected={tab === ALL}
          onPress={() => setTab(ALL)}
          testID="category-tab-all"
        />
        {menu
          .filter((cat) => cat.items.length > 0)
          .map((cat) => (
            <Chip
              key={cat.id}
              role="tab"
              label={categoryDisplayName(cat.name, locale).primary}
              selected={tab === cat.slug}
              onPress={() => setTab(cat.slug)}
              testID={`category-tab-${cat.slug}`}
            />
          ))}
      </ScrollView>
      <View
        style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}
        accessibilityLabel={t('menu.filters')}
      >
        <Chip
          role="checkbox"
          emoji="🌱"
          label={t('menu.filterVegan')}
          selected={vegan}
          onPress={() => setVegan((v) => !v)}
        />
        <Chip
          role="checkbox"
          emoji="😴"
          label={t('menu.filterNoCaffeine')}
          selected={noCaffeine}
          onPress={() => setNoCaffeine((v) => !v)}
        />
      </View>
      {toast && (
        <Text style={[s.body, s.bold, { color: c.successInk }]} accessibilityLiveRegion="polite">
          {toast}
        </Text>
      )}
    </View>
  );

  return (
    <View style={s.screen}>
      <SectionList
        contentContainerStyle={[s.content, { paddingBottom: CART_BAR_SPACE, gap: 12 }]}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={reload} />}
        sections={sections}
        stickySectionHeadersEnabled={false}
        ListHeaderComponent={header}
        ListEmptyComponent={
          <View style={{ alignItems: 'center', gap: 8, padding: 24 }}>
            <Mascot mood="sleepy" />
            <Text style={[s.body, { textAlign: 'center' }]}>{t('menu.noMatches')}</Text>
          </View>
        }
        ListFooterComponent={
          settings ? (
            <View style={{ marginTop: 8 }}>
              <UberEatsButton url={settings.uberEatsUrl} />
            </View>
          ) : undefined
        }
        renderSectionHeader={({ section }) => (
          <View style={{ paddingTop: 8 }}>
            <Text style={s.h2} accessibilityRole="header">
              {section.name.primary}
            </Text>
            {section.name.secondary ? <Text style={s.muted}>{section.name.secondary}</Text> : null}
          </View>
        )}
        keyExtractor={(row) => row.map((i) => i.id).join('|')}
        renderItem={({ item: row }) => (
          <View style={{ flexDirection: 'row', gap: GAP }}>
            {row.map((item) => (
              <MenuCard
                key={item.id}
                item={item}
                width={cardWidth}
                onAdded={(n) => setToast(t('menu.quickAdded', { name: n }))}
              />
            ))}
          </View>
        )}
      />
      <CartBar />
    </View>
  );
}
