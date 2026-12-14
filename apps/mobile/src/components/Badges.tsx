import type { Badge } from '@sitchill/core';
import { Text, View } from 'react-native';
import { useI18n } from '@/lib/i18n';
import { font, fontSizes, radii, useTheme, type ThemeColors } from '@/lib/theme';

const EMOJI: Record<Badge, string> = { best_seller: '🔥', must_try: '✨', vegan: '🌱' };
const TILT: Record<Badge, string> = { best_seller: '-3deg', must_try: '2deg', vegan: '-2deg' };

function tone(b: Badge, c: ThemeColors) {
  if (b === 'best_seller') return { bg: c.primary, fg: c.onPrimary };
  if (b === 'must_try') return { bg: c.mango, fg: c.onMango };
  return { bg: c.success, fg: c.onSuccess };
}

/** Tilted sticker badges. Emojis are decorative; the text carries the meaning. */
export function Badges({ badges }: { badges: Badge[] }) {
  const { t } = useI18n();
  const { c } = useTheme();
  if (badges.length === 0) return null;
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
      {badges.map((b) => {
        const k = tone(b, c);
        return (
          <View key={b} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: k.bg, borderRadius: radii.pill, paddingHorizontal: 10, paddingVertical: 3, transform: [{ rotate: TILT[b] }] }}>
            <Text accessibilityElementsHidden importantForAccessibility="no" style={{ fontSize: fontSizes.xs }}>{EMOJI[b]}</Text>
            <Text style={{ fontFamily: font.bold, fontSize: fontSizes.xs, color: k.fg }}>{t(`badge.${b}`)}</Text>
          </View>
        );
      })}
    </View>
  );
}
