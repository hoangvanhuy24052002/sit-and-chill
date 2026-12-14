import { Switch, Text, View } from 'react-native';
import { haptic } from '@/lib/haptics';
import { useI18n } from '@/lib/i18n';
import { useTheme } from '@/lib/theme';

/** Day ↔ Night Chill switch (remembered on this phone). */
export function ThemeToggle() {
  const { t } = useI18n();
  const { c, s, mode, setMode } = useTheme();
  const night = mode === 'night';
  return (
    <View style={s.between}>
      <Text style={[s.body, s.bold, { flex: 1 }]}>
        {t('theme.label')}: {night ? t('theme.night') : t('theme.light')}
      </Text>
      <Switch
        value={night}
        onValueChange={(v) => {
          haptic.tap();
          setMode(v ? 'night' : 'light');
        }}
        accessibilityLabel={t('theme.night')}
        trackColor={{ true: c.blue, false: c.line }}
        thumbColor={night ? c.mango : c.surface}
      />
    </View>
  );
}
