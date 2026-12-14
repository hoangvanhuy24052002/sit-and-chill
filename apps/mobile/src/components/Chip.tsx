import { Pressable, Text, View } from 'react-native';
import { haptic } from '@/lib/haptics';
import { font, fontSizes, minTouchTarget, radii, useTheme } from '@/lib/theme';

/** Pill-shaped choice chip used for options, filters and category tabs. */
export function Chip({
  label,
  selected,
  onPress,
  role = 'radio',
  disabled,
  emoji,
  testID,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  role?: 'radio' | 'checkbox' | 'tab' | 'button';
  disabled?: boolean;
  /** Decorative only: hidden from screen readers. */
  emoji?: string;
  testID?: string;
}) {
  const { c } = useTheme();
  return (
    <Pressable
      testID={testID}
      accessibilityRole={role}
      accessibilityLabel={label}
      accessibilityState={role === 'tab' || role === 'button' ? { selected, disabled: !!disabled } : { checked: selected, disabled: !!disabled }}
      disabled={disabled}
      onPress={() => {
        haptic.tap();
        onPress();
      }}
      style={({ pressed }) => ({
        minHeight: minTouchTarget,
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: radii.pill,
        borderWidth: 2,
        borderColor: selected ? c.inverse : c.line,
        backgroundColor: selected ? c.inverse : c.surface,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        opacity: disabled ? 0.45 : 1,
        transform: [{ scale: pressed ? 0.96 : 1 }],
      })}
    >
      {emoji ? (
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Text style={{ fontSize: fontSizes.base }}>{emoji}</Text>
        </View>
      ) : null}
      <Text style={{ fontFamily: font.semibold, fontSize: fontSizes.base, color: selected ? c.onInverse : c.ink, flexShrink: 1 }}>{label}</Text>
    </Pressable>
  );
}
