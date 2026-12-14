import { formatCAD } from '@sitchill/core';
import { router } from 'expo-router';
import { useEffect, useRef } from 'react';
import { Animated, Pressable, Text, View } from 'react-native';
import { useCart } from '@/lib/cart';
import { useI18n } from '@/lib/i18n';
import { font, fontSizes, radii, useReduceMotion, useTheme } from '@/lib/theme';

/** Height to reserve at the bottom of a scroll view that shows the cart bar. */
export const CART_BAR_SPACE = 88;

/** Sticky bar above the tab bar: count, total and a shortcut to the cart. */
export function CartBar() {
  const { t, locale } = useI18n();
  const { c } = useTheme();
  const { lines, count } = useCart();
  const reduce = useReduceMotion();
  const pop = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (reduce || count === 0) return;
    pop.setValue(1.25);
    Animated.spring(pop, { toValue: 1, friction: 4, useNativeDriver: true }).start();
  }, [count, pop, reduce]);
  if (count === 0) return null;
  const total = lines.reduce((sum, l) => sum + l.snapshot.unitPriceCents * l.quantity, 0);
  const label = `${count === 1 ? t('cartBar.one') : t('cartBar.many', { count })} · ${formatCAD(total, locale)}`;
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: 12, right: 12, bottom: 12 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}. ${t('cartBar.view')}`}
        onPress={() => router.push('/cart')}
        style={({ pressed }) => ({
          minHeight: 60,
          borderRadius: radii.pill,
          backgroundColor: c.inverse,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingLeft: 8,
          paddingRight: 20,
          gap: 12,
          shadowColor: '#000',
          shadowOpacity: 0.3,
          shadowRadius: 16,
          shadowOffset: { width: 0, height: 8 },
          elevation: 8,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        })}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flexShrink: 1 }}>
          <Animated.View style={{ minWidth: 44, height: 44, borderRadius: 22, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8, transform: [{ scale: pop }] }}>
            <Text style={{ fontFamily: font.bold, fontSize: fontSizes.lg, color: c.onPrimary }}>{count}</Text>
          </Animated.View>
          <Text style={{ fontFamily: font.bold, fontSize: fontSizes.base, color: c.onInverse, flexShrink: 1 }}>{label}</Text>
        </View>
        <Text style={{ fontFamily: font.bold, fontSize: fontSizes.base, color: c.onInverse }}>{t('cartBar.view')} →</Text>
      </Pressable>
    </View>
  );
}
