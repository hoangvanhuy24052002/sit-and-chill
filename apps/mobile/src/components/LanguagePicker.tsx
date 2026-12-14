import { LANGUAGE_NAMES, LOCALES } from '@sitchill/core';
import { View } from 'react-native';
import { useI18n } from '@/lib/i18n';
import { Chip } from './Chip';

export function LanguagePicker() {
  const { locale, setLocale, t } = useI18n();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={t('a11y.language')} style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
      {LOCALES.map((l) => (
        <Chip key={l} label={LANGUAGE_NAMES[l]} selected={l === locale} onPress={() => setLocale(l)} />
      ))}
    </View>
  );
}
