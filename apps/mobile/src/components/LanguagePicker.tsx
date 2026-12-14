import { LANGUAGE_NAMES, LOCALES } from '@sitchill/core';
import { Pressable, Text, View } from 'react-native';
import { useI18n } from '@/lib/i18n';
import { colors, font } from '@/lib/theme';

export function LanguagePicker() {
  const { locale, setLocale, t } = useI18n();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={t('a11y.language')} style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
      {LOCALES.map((l) => {
        const selected = l === locale;
        return (
          <Pressable
            key={l}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            onPress={() => setLocale(l)}
            style={{ minHeight: 44, paddingHorizontal: 14, justifyContent: 'center', borderRadius: 999, borderWidth: 2, borderColor: colors.coffee[800], backgroundColor: selected ? colors.coffee[900] : colors.white }}
          >
            <Text style={{ fontFamily: font.semibold, color: selected ? colors.cream[50] : colors.coffee[900] }}>{LANGUAGE_NAMES[l]}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
