import { Tabs } from 'expo-router';
import { Text, type ColorValue } from 'react-native';
import { useCart } from '@/lib/cart';
import { useI18n } from '@/lib/i18n';
import { colors, font } from '@/lib/theme';

const icon = (glyph: string) =>
  function TabIcon({ color }: { color: ColorValue }) {
    return <Text style={{ fontSize: 20, color }} accessibilityElementsHidden>{glyph}</Text>;
  };

export default function TabsLayout() {
  const { t } = useI18n();
  const { count } = useCart();
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.lacquer[600],
        tabBarInactiveTintColor: colors.coffee[600],
        tabBarStyle: { backgroundColor: colors.cream[50], borderTopColor: colors.lacquer[600], borderTopWidth: 3 },
        tabBarLabelStyle: { fontFamily: font.semibold },
        headerStyle: { backgroundColor: colors.cream[50] },
        headerTitleStyle: { fontFamily: font.display, fontSize: 24, color: colors.coffee[900] },
      }}
    >
      <Tabs.Screen name="index" options={{ title: t('nav.home'), headerTitle: 'SIT&Chill', tabBarIcon: icon('☕') }} />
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
