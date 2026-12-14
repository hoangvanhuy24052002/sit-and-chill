import { Tabs } from 'expo-router';
import { Text, View, type ColorValue } from 'react-native';
import { LanguagePicker } from '@/components/LanguagePicker';
import { LogoTitle } from '@/components/Logo';
import { useCart } from '@/lib/cart';
import { useI18n } from '@/lib/i18n';
import { font, fontSizes, useTheme } from '@/lib/theme';

const icon = (glyph: string) =>
  function TabIcon({ color }: { color: ColorValue }) {
    return (
      <Text style={{ fontSize: 22, color }} accessibilityElementsHidden importantForAccessibility="no">
        {glyph}
      </Text>
    );
  };

export default function TabsLayout() {
  const { t } = useI18n();
  const { c } = useTheme();
  const { count } = useCart();
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: c.primaryInk,
        tabBarInactiveTintColor: c.muted,
        tabBarStyle: { backgroundColor: c.surface, borderTopColor: c.primary, borderTopWidth: 3 },
        tabBarLabelStyle: { fontFamily: font.semibold, fontSize: fontSizes.xs },
        tabBarBadgeStyle: { backgroundColor: c.mango, color: c.onMango, fontFamily: font.bold },
        headerStyle: { backgroundColor: c.canvas },
        headerShadowVisible: false,
        headerTitleStyle: { fontFamily: font.display, fontSize: 26, color: c.ink },
        sceneStyle: { backgroundColor: c.canvas },
        // VN | EN | FR at the top-right of every tab, like the website header.
        headerRight: () => (
          <View style={{ marginRight: 12 }}>
            <LanguagePicker />
          </View>
        ),
      }}
    >
      <Tabs.Screen name="index" options={{ title: t('nav.home'), headerTitle: () => <LogoTitle />, tabBarIcon: icon('☕') }} />
      <Tabs.Screen name="menu" options={{ title: t('nav.menu'), tabBarIcon: icon('📜') }} />
      <Tabs.Screen
        name="cart"
        options={{
          title: t('nav.cart'),
          tabBarIcon: icon('🛍'),
          tabBarBadge: count > 0 ? count : undefined,
          tabBarAccessibilityLabel: t('a11y.cartCount', { count }),
        }}
      />
      <Tabs.Screen name="account" options={{ title: t('nav.account'), tabBarIcon: icon('🪑') }} />
    </Tabs>
  );
}
