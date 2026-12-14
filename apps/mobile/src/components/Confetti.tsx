import { useEffect, useMemo, useRef } from 'react';
import { Animated, Dimensions, Easing, StyleSheet, View } from 'react-native';
import { useReduceMotion, useTheme } from '@/lib/theme';

const PIECES = 28;

/** One burst of falling confetti. Skipped entirely when reduce motion is on. */
export function Confetti() {
  const { c } = useTheme();
  const reduce = useReduceMotion();
  const fall = useRef(new Animated.Value(0)).current;
  const { width, height } = Dimensions.get('window');
  const pieces = useMemo(() => {
    const palette = [c.primary, c.blue, c.mango, c.lotus, c.success];
    return Array.from({ length: PIECES }, (_, i) => ({
      x: Math.random() * width,
      drift: (Math.random() - 0.5) * 120,
      delay: Math.random() * 0.35,
      spin: `${Math.round(Math.random() * 720 - 360)}deg`,
      color: palette[i % palette.length],
      w: 8 + Math.random() * 6,
    }));
  }, [c, width]);
  useEffect(() => {
    if (reduce) return;
    Animated.timing(fall, { toValue: 1, duration: 2600, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
  }, [fall, reduce]);
  if (reduce) return null;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {pieces.map((p, i) => {
        const progress = fall.interpolate({ inputRange: [p.delay, 1], outputRange: [0, 1], extrapolate: 'clamp' });
        return (
          <Animated.View
            key={i}
            style={{
              position: 'absolute',
              left: p.x,
              top: -20,
              width: p.w,
              height: p.w * 1.6,
              borderRadius: 2,
              backgroundColor: p.color,
              opacity: progress.interpolate({ inputRange: [0, 0.85, 1], outputRange: [1, 1, 0] }),
              transform: [
                { translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [0, height * 0.9] }) },
                { translateX: progress.interpolate({ inputRange: [0, 1], outputRange: [0, p.drift] }) },
                { rotate: progress.interpolate({ inputRange: [0, 1], outputRange: ['0deg', p.spin] }) },
              ],
            }}
          />
        );
      })}
    </View>
  );
}
