import { ActivityIndicator, Pressable, StyleSheet, Text, type ViewStyle } from 'react-native';
import { font, fontSizes, minTouchTarget, radii, spacing, useTheme, type ThemeColors } from '@/lib/theme';

type Variant = 'primary' | 'secondary' | 'blue' | 'mango' | 'ghost';

function variantStyle(v: Variant, c: ThemeColors): { container: ViewStyle; text: string } {
  switch (v) {
    case 'primary':
      return { container: { backgroundColor: c.primary }, text: c.onPrimary };
    case 'secondary':
      return { container: { backgroundColor: c.surface, borderWidth: 2, borderColor: c.lineStrong }, text: c.ink };
    case 'blue':
      return { container: { backgroundColor: c.blue }, text: c.onBlue };
    case 'mango':
      return { container: { backgroundColor: c.mango }, text: c.onMango };
    case 'ghost':
      return { container: { backgroundColor: 'transparent', borderWidth: 2, borderStyle: 'dashed', borderColor: c.muted }, text: c.muted };
  }
}

/** Chunky pill button (≥ 48px tall). */
export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled,
  loading,
  accessibilityHint,
  style,
  testID,
}: {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  disabled?: boolean;
  loading?: boolean;
  accessibilityHint?: string;
  style?: ViewStyle;
  testID?: string;
}) {
  const { c } = useTheme();
  const v = variantStyle(variant, c);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled || !!loading, busy: !!loading }}
      accessibilityHint={accessibilityHint}
      onPress={disabled || loading ? undefined : onPress}
      testID={testID}
      style={({ pressed }) => [styles.base, v.container, (disabled || loading) && styles.disabled, pressed && styles.pressed, style]}
    >
      {loading ? <ActivityIndicator color={v.text} /> : <Text style={[styles.label, { color: v.text }]}>{label}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: minTouchTarget + 4,
    borderRadius: radii.pill,
    paddingHorizontal: spacing[5],
    paddingVertical: spacing[2],
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontFamily: font.bold, fontSize: fontSizes.base, textAlign: 'center' },
  disabled: { opacity: 0.55 },
  pressed: { transform: [{ scale: 0.97 }] },
});
