import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useI18n } from '@/lib/i18n';
import { colors, font } from '@/lib/theme';

export function Stepper({ value, min, max, onChange }: { value: number; min: number; max: number; onChange: (v: number) => void }) {
  const { t } = useI18n();
  return (
    <View style={styles.row} accessibilityLabel={t('item.quantity')}>
      <Pressable accessibilityRole="button" accessibilityLabel={t('item.decrease')} accessibilityState={{ disabled: value <= min }} disabled={value <= min} onPress={() => onChange(value - 1)} style={[styles.btn, value <= min && styles.off]}>
        <Text style={styles.sign}>−</Text>
      </Pressable>
      <Text style={styles.value} accessibilityLiveRegion="polite">{value}</Text>
      <Pressable accessibilityRole="button" accessibilityLabel={t('item.increase')} accessibilityState={{ disabled: value >= max }} disabled={value >= max} onPress={() => onChange(value + 1)} style={[styles.btn, value >= max && styles.off]}>
        <Text style={styles.sign}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  btn: { width: 44, height: 44, borderRadius: 22, borderWidth: 2, borderColor: colors.coffee[800], alignItems: 'center', justifyContent: 'center', backgroundColor: colors.white },
  off: { opacity: 0.4 },
  sign: { fontSize: 22, fontFamily: font.bold, color: colors.coffee[900] },
  value: { width: 28, textAlign: 'center', fontSize: 18, fontFamily: font.bold, color: colors.coffee[900] },
});
