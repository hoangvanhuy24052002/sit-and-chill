import { formatCAD, itemDisplayName, localized, startingPrice } from '@sitchill/core';
import { router } from 'expo-router';
import { Pressable, RefreshControl, SectionList, Text, View } from 'react-native';
import { MenuImage } from '@/components/MenuImage';
import { PhinLoader } from '@/components/PhinLoader';
import { UberEatsButton } from '@/components/UberEatsButton';
import { useI18n } from '@/lib/i18n';
import { colors, s } from '@/lib/theme';
import { useStoreData } from '@/lib/useStoreData';

export default function Menu() {
  const { t, locale } = useI18n();
  const { menu, settings, error, refreshing, reload } = useStoreData();
  if (!menu) return error ? <Text style={[s.error, { margin: 16 }]}>{t('errors.network')}</Text> : <PhinLoader label={t('a11y.loading')} />;

  return (
    <SectionList
      style={s.screen}
      contentContainerStyle={s.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={reload} />}
      sections={menu.filter((c) => c.items.length).map((c) => ({ key: c.id, title: localized(c.name, locale), vi: c.name.vi, data: c.items }))}
      ListHeaderComponent={settings ? <UberEatsButton url={settings.uberEatsUrl} /> : undefined}
      renderSectionHeader={({ section }) => (
        <Text style={[s.h2, { backgroundColor: colors.cream[50], paddingTop: 8 }]} accessibilityRole="header">
          {section.title}
          {locale !== 'vi' ? <Text style={[s.muted, { fontSize: 16 }]}>  {section.vi}</Text> : null}
        </Text>
      )}
      renderItem={({ item }) => {
        const name = itemDisplayName(item, locale);
        const price = formatCAD(startingPrice(item), locale);
        return (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${name.primary}, ${name.secondary}, ${t('menu.from', { price })}${item.isSoldOut ? `, ${t('menu.soldOut')}` : ''}`}
            onPress={() => router.push(`/item/${item.slug}`)}
            style={({ pressed }) => [s.card, { flexDirection: 'row', gap: 12, marginBottom: 12, opacity: pressed ? 0.85 : 1 }]}
          >
            <MenuImage url={item.imageUrl} size={84} />
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[s.body, s.bold, { fontSize: 18 }]}>{name.primary}</Text>
              <Text style={s.muted}>{name.secondary}</Text>
              <Text style={[s.body, { marginTop: 4 }]}>{t('menu.from', { price })}</Text>
              {item.isSoldOut && <Text style={[s.muted, { color: colors.lacquer[700], fontWeight: '700' }]}>{t('menu.soldOut')}</Text>}
            </View>
          </Pressable>
        );
      }}
    />
  );
}
