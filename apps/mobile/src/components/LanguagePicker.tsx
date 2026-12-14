import { LANGUAGE_NAMES, type Locale } from '@sitchill/core';
import { Pressable, Text, View } from 'react-native';
import { useI18n } from '@/lib/i18n';
import { font, useTheme } from '@/lib/theme';

/** Short codes shown on the switch (Vietnamese first). Screen readers hear the full name. */
const OPTIONS: { locale: Locale; code: string }[] = [
  { locale: 'vi', code: 'VN' },
  { locale: 'en', code: 'EN' },
  { locale: 'fr', code: 'FR' },
];

/** Compact VN | EN | FR switch (same as the website header). */
export function LanguagePicker() {
  const { locale, setLocale, t } = useI18n();
  const { c } = useTheme();
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={t('a11y.language')}
      style={{
        flexDirection: 'row',
        alignSelf: 'flex-start',
        borderWidth: 2,
        borderColor: c.line,
        backgroundColor: c.surface,
        borderRadius: 999,
        padding: 2,
      }}
    >
      {OPTIONS.map((o) => {
        const active = o.locale === locale;
        return (
          <Pressable
            key={o.locale}
            onPress={() => !active && setLocale(o.locale)}
            accessibilityRole="radio"
            accessibilityState={{ checked: active }}
            accessibilityLabel={LANGUAGE_NAMES[o.locale]}
            hitSlop={4}
            testID={`lang-${o.locale}`}
            style={{
              minWidth: 44,
              height: 40,
              paddingHorizontal: 8,
              borderRadius: 999,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: active ? c.inverse : 'transparent',
            }}
          >
            <Text
              maxFontSizeMultiplier={1.4}
              style={{ fontFamily: font.bold, fontSize: 14, letterSpacing: 0.5, color: active ? c.onInverse : c.muted }}
            >
              {o.code}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
