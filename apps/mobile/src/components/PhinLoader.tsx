import { useEffect, useRef } from 'react';
import { Animated, Easing, Text, View } from 'react-native';
import { useReduceMotion, useTheme } from '@/lib/theme';

/** Phin filter dripping into a glass. Respects the OS "reduce motion" setting. */
export function PhinLoader({ label }: { label: string }) {
  const { c, s } = useTheme();
  const reduce = useReduceMotion();
  const drop = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduce) return;
    const loop = Animated.loop(Animated.timing(drop, { toValue: 1, duration: 1400, easing: Easing.in(Easing.quad), useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, [drop, reduce]);
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={label} style={{ flex: 1, alignItems: 'center', padding: 24, backgroundColor: c.canvas }}>
      <View style={{ width: 40, height: 8, borderRadius: 3, backgroundColor: c.muted }} />
      <View style={{ width: 34, height: 22, backgroundColor: c.surfaceAlt, borderWidth: 2, borderColor: c.lineStrong }} />
      <View style={{ width: 60, height: 6, borderRadius: 3, backgroundColor: c.muted }} />
      <Animated.View
        style={{
          width: 6,
          height: 8,
          borderRadius: 3,
          backgroundColor: c.lineStrong,
          marginTop: 2,
          opacity: drop.interpolate({ inputRange: [0, 0.15, 0.85, 1], outputRange: [0, 1, 1, 0] }),
          transform: [{ translateY: drop.interpolate({ inputRange: [0, 1], outputRange: [0, 28] }) }],
        }}
      />
      <View style={{ width: 40, height: 44, borderWidth: 2, borderColor: c.lineStrong, borderTopWidth: 0, marginTop: 4, justifyContent: 'flex-end', overflow: 'hidden' }}>
        <View style={{ height: 20, backgroundColor: c.muted }} />
        <View style={{ height: 8, backgroundColor: c.mango }} />
      </View>
      <Text style={[s.muted, { marginTop: 12 }]}>{label}</Text>
    </View>
  );
}
