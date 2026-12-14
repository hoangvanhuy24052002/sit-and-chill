import { Pressable, Text, View } from 'react-native';
import { haptic } from '@/lib/haptics';
import { useI18n } from '@/lib/i18n';
import { font, fontSizes, useTheme } from '@/lib/theme';

export function Stepper({ value, min, max, onChange }: { value: number; min: number; max: number; onChange: (v: number) => void }) {
  const { t } = useI18n();
  const { c } = useTheme();
  const btn = (label: string, sign: string, disabled: boolean, next: number) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={() => {
        haptic.tap();
        onChange(next);
      }}
      style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 2, borderColor: c.lineStrong, alignItems: 'center', justifyContent: 'center', backgroundColor: c.surface, opacity: disabled ? 0.4 : 1 }}
    >
      <Text style={{ fontSize: 22, fontFamily: font.bold, color: c.ink }}>{sign}</Text>
    </Pressable>
  );
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }} accessibilityLabel={t('item.quantity')}>
      {btn(t('item.decrease'), '−', value <= min, value - 1)}
      <Text style={{ minWidth: 28, textAlign: 'center', fontSize: fontSizes.lg, fontFamily: font.bold, color: c.ink }} accessibilityLiveRegion="polite">
        {value}
      </Text>
      {btn(t('item.increase'), '+', value >= max, value + 1)}
    </View>
  );
}
