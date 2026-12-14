import type { Allergen, CaffeineLevel } from '@sitchill/core';
import { Text, View } from 'react-native';
import { useI18n } from '@/lib/i18n';
import { font, fontSizes, radii, useTheme } from '@/lib/theme';

const BEANS: Record<CaffeineLevel, number> = { none: 0, low: 1, medium: 2, high: 3 };

/** Allergen tags and a 3-bean caffeine meter. */
export function ItemFacts({ allergens, caffeine }: { allergens: Allergen[]; caffeine: CaffeineLevel }) {
  const { t } = useI18n();
  const { c, s } = useTheme();
  return (
    <View style={[s.card, { gap: 12 }]}>
      <View style={{ gap: 6 }}>
        <Text style={[s.body, s.bold]} accessibilityRole="header">{t('allergen.title')}</Text>
        {allergens.length === 0 ? (
          <Text style={s.muted}>{t('allergen.none')}</Text>
        ) : (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {allergens.map((a) => (
              <Text key={a} style={{ fontFamily: font.semibold, fontSize: fontSizes.sm, color: c.mangoInk, backgroundColor: c.mangoSoft, borderRadius: radii.pill, paddingHorizontal: 12, paddingVertical: 4, overflow: 'hidden' }}>
                {t(`allergen.${a}`)}
              </Text>
            ))}
          </View>
        )}
        <Text style={[s.muted, { fontSize: fontSizes.xs }]}>{t('allergen.disclaimer')}</Text>
      </View>
      <View style={s.row} accessible accessibilityLabel={t(`caffeine.${caffeine}`)}>
        <View style={{ flexDirection: 'row', gap: 4 }}>
          {[1, 2, 3].map((n) => (
            <View key={n} style={{ width: 16, height: 22, borderRadius: 10, transform: [{ rotate: '20deg' }], borderWidth: 2, borderColor: c.lineStrong, backgroundColor: n <= BEANS[caffeine] ? c.lineStrong : 'transparent' }} />
          ))}
        </View>
        <Text style={[s.body, s.bold]}>{t(`caffeine.${caffeine}`)}</Text>
      </View>
    </View>
  );
}
