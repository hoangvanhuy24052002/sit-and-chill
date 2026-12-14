import { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { useReduceMotion, useTheme } from '@/lib/theme';

/** "Phin", the SIT&Chill mascot (original art): an iced-coffee cup. Decorative only. */
export function Mascot({ mood = 'happy', size = 110 }: { mood?: 'happy' | 'sleepy' | 'wink'; size?: number }) {
  const { c } = useTheme();
  const reduce = useReduceMotion();
  const bob = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduce) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(bob, { toValue: 1, duration: 1400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(bob, { toValue: 0, duration: 1400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [bob, reduce]);
  const ink = c.ink;
  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ transform: [{ translateY: bob.interpolate({ inputRange: [0, 1], outputRange: [0, -6] }) }] }}
    >
      <Svg width={size} height={size} viewBox="0 0 120 120">
        <Path d="M72 6 L64 34" stroke={c.primary} strokeWidth={7} strokeLinecap="round" />
        <Rect x={28} y={30} width={64} height={12} rx={6} fill={c.surfaceAlt} stroke={ink} strokeWidth={3} />
        <Path d="M32 42 h56 l-7 62 a8 8 0 0 1 -8 7 h-26 a8 8 0 0 1 -8 -7z" fill={c.surface} stroke={ink} strokeWidth={3} />
        <Path d="M35.5 60 h49 l-4.6 42 a5 5 0 0 1 -5 4.4 h-29.8 a5 5 0 0 1 -5 -4.4z" fill={c.muted} />
        <Path d="M38.3 86 h43.4 l-1.7 16 a5 5 0 0 1 -5 4.4 h-29.8 a5 5 0 0 1 -5 -4.4z" fill={c.mango} />
        <Rect x={44} y={62} width={12} height={12} rx={3} fill={c.surface} opacity={0.7} transform="rotate(-12 50 68)" />
        <Rect x={64} y={66} width={11} height={11} rx={3} fill={c.surface} opacity={0.7} transform="rotate(10 69 71)" />
        {mood === 'sleepy' ? (
          <>
            <Path d="M46 52 q4 3 8 0" stroke={ink} strokeWidth={3} fill="none" strokeLinecap="round" />
            <Path d="M66 52 q4 3 8 0" stroke={ink} strokeWidth={3} fill="none" strokeLinecap="round" />
            <Circle cx={60} cy={60} r={2.5} fill={ink} />
          </>
        ) : (
          <>
            <Circle cx={50} cy={51} r={3.6} fill={ink} />
            {mood === 'wink' ? (
              <Path d="M66 51 q4 -4 8 0" stroke={ink} strokeWidth={3} fill="none" strokeLinecap="round" />
            ) : (
              <Circle cx={70} cy={51} r={3.6} fill={ink} />
            )}
            <Path d="M53 57 q7 7 14 0" stroke={ink} strokeWidth={3} fill="none" strokeLinecap="round" />
          </>
        )}
        <Circle cx={44} cy={57} r={3.5} fill={c.lotus} opacity={0.8} />
        <Circle cx={76} cy={57} r={3.5} fill={c.lotus} opacity={0.8} />
      </Svg>
    </Animated.View>
  );
}
