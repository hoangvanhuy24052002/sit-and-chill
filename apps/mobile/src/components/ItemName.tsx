import type { DisplayName } from '@sitchill/core';
import { Text, View } from 'react-native';
import { font, fontSizes, useTheme } from '@/lib/theme';

const SIZES = {
  card: { main: fontSizes.cardName, sub: fontSizes.subtitle },
  title: { main: fontSizes.itemTitle, sub: fontSizes.lg },
  line: { main: fontSizes.lg, sub: fontSizes.subtitle },
} as const;

/** UI-language name first, Vietnamese (or English in the Vietnamese UI) below. Wraps; never truncated. */
export function ItemName({ name, size = 'line', header }: { name: DisplayName; size?: keyof typeof SIZES; header?: boolean }) {
  const { c } = useTheme();
  const z = SIZES[size];
  return (
    <View style={{ flexShrink: 1 }}>
      <Text accessibilityRole={header ? 'header' : undefined} style={{ fontFamily: font.display, fontSize: z.main, lineHeight: Math.round(z.main * 1.2), color: c.ink }}>
        {name.primary}
      </Text>
      {name.secondary ? (
        <Text style={{ fontFamily: font.semibold, fontSize: z.sub, lineHeight: Math.round(z.sub * 1.35), color: c.muted }}>{name.secondary}</Text>
      ) : null}
    </View>
  );
}
