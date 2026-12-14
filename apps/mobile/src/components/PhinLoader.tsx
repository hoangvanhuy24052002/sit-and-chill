import { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { colors, s } from '@/lib/theme';

/** Phin filter dripping into a glass. Respects the OS "reduce motion" setting. */
export function PhinLoader({ label }: { label: string }) {
  const drop = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    let loop: Animated.CompositeAnimation | undefined;
    void AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (reduce) return;
      loop = Animated.loop(
        Animated.timing(drop, { toValue: 1, duration: 1400, easing: Easing.in(Easing.quad), useNativeDriver: true }),
      );
      loop.start();
    });
    return () => loop?.stop();
  }, [drop]);
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={label} style={styles.wrap}>
      <View style={styles.lid} />
      <View style={styles.chamber} />
      <View style={styles.plate} />
      <Animated.View
        style={[
          styles.drop,
          {
            opacity: drop.interpolate({ inputRange: [0, 0.15, 0.85, 1], outputRange: [0, 1, 1, 0] }),
            transform: [{ translateY: drop.interpolate({ inputRange: [0, 1], outputRange: [0, 28] }) }],
          },
        ]}
      />
      <View style={styles.glass}>
        <View style={styles.coffee} />
        <View style={styles.milk} />
      </View>
      <Text style={[s.muted, { marginTop: 12 }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', padding: 24 },
  lid: { width: 40, height: 8, borderRadius: 3, backgroundColor: colors.coffee[500] },
  chamber: { width: 34, height: 22, backgroundColor: colors.coffee[300], borderWidth: 2, borderColor: colors.coffee[700] },
  plate: { width: 60, height: 6, borderRadius: 3, backgroundColor: colors.coffee[500] },
  drop: { width: 6, height: 8, borderRadius: 3, backgroundColor: colors.coffee[800], marginTop: 2 },
  glass: { width: 40, height: 44, borderWidth: 2, borderColor: colors.coffee[700], borderTopWidth: 0, marginTop: 4, justifyContent: 'flex-end', overflow: 'hidden' },
  coffee: { height: 20, backgroundColor: colors.coffee[700] },
  milk: { height: 8, backgroundColor: colors.cream[200] },
});
