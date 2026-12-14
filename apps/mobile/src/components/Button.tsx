import { ActivityIndicator, Pressable, StyleSheet, Text, type ViewStyle } from 'react-native';
import { colors, font, minTouchTarget, radii, semantic, spacing } from '@/lib/theme';

type Variant = 'primary' | 'secondary' | 'blue' | 'ghost';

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
  const v = variants[variant];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled || !!loading, busy: !!loading }}
      accessibilityHint={accessibilityHint}
      onPress={disabled || loading ? undefined : onPress}
      testID={testID}
      style={({ pressed }) => [styles.base, v.container, (disabled || loading) && styles.disabled, pressed && styles.pressed, style]}
    >
      {loading ? <ActivityIndicator color={v.text.color} /> : <Text style={[styles.label, v.text]}>{label}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: minTouchTarget,
    borderRadius: radii.pill,
    paddingHorizontal: spacing[5],
    paddingVertical: spacing[2],
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontFamily: font.bold, fontSize: 16 },
  disabled: { opacity: 0.55 },
  pressed: { transform: [{ translateY: 1 }] },
});

const variants: Record<Variant, { container: object; text: { color: string } }> = {
  primary: { container: { backgroundColor: semantic.primary }, text: { color: colors.white } },
  secondary: { container: { backgroundColor: colors.white, borderWidth: 2, borderColor: colors.coffee[800] }, text: { color: colors.coffee[900] } },
  blue: { container: { backgroundColor: colors.stoolBlue[600] }, text: { color: colors.white } },
  ghost: { container: { backgroundColor: 'transparent', borderWidth: 2, borderStyle: 'dashed', borderColor: colors.coffee[500] }, text: { color: colors.coffee[700] } },
};
