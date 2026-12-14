import { quickAddLine, type MenuItem } from '@sitchill/core';
import { useRef } from 'react';
import { Animated, Pressable, Text } from 'react-native';
import { useCart } from '@/lib/cart';
import { haptic } from '@/lib/haptics';
import { useI18n } from '@/lib/i18n';
import { font, useReduceMotion, useTheme } from '@/lib/theme';

/** Round "+" that adds one with default options (menu quick add: 2 taps). */
export function QuickAddButton({ item, name, onAdded }: { item: MenuItem; name: string; onAdded?: (name: string) => void }) {
  const { t } = useI18n();
  const { c } = useTheme();
  const cart = useCart();
  const reduce = useReduceMotion();
  const scale = useRef(new Animated.Value(1)).current;
  const line = quickAddLine(item);
  if (!line) return null;
  return (
    <Pressable
      testID={`quick-add-${item.slug}`}
      accessibilityRole="button"
      accessibilityLabel={t('menu.quickAdd', { name })}
      hitSlop={6}
      onPress={() => {
        cart.add(line);
        haptic.added();
        onAdded?.(name);
        if (!reduce) {
          scale.setValue(1.3);
          Animated.spring(scale, { toValue: 1, friction: 3, useNativeDriver: true }).start();
        }
      }}
    >
      <Animated.View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center', transform: [{ scale }] }}>
        <Text style={{ fontFamily: font.bold, fontSize: 28, lineHeight: 32, color: c.onPrimary }}>+</Text>
      </Animated.View>
    </Pressable>
  );
}
