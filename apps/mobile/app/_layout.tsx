import { Baloo2_800ExtraBold, useFonts as useBaloo } from '@expo-google-fonts/baloo-2';
import {
  BeVietnamPro_400Regular,
  BeVietnamPro_600SemiBold,
  BeVietnamPro_700Bold,
  useFonts as useBeVietnam,
} from '@expo-google-fonts/be-vietnam-pro';
import { StripeProvider } from '@stripe/stripe-react-native';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { CartProvider } from '@/lib/cart';
import { env } from '@/lib/env';
import { I18nProvider, useI18n } from '@/lib/i18n';
import { font, ThemeProvider, useTheme } from '@/lib/theme';

void SplashScreen.preventAutoHideAsync();

function RootStack() {
  const { t } = useI18n();
  const { c, mode } = useTheme();
  return (
    <>
      <StatusBar style={mode === 'night' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: c.canvas },
          headerTintColor: c.ink,
          headerTitleStyle: { fontFamily: font.bold },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: c.canvas },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="item/[slug]" options={{ title: t('menu.customize') }} />
        <Stack.Screen name="checkout" options={{ title: t('checkout.title') }} />
        <Stack.Screen name="order/[id]" options={{ title: t('order.statusLabel'), headerBackVisible: false }} />
        <Stack.Screen name="store" options={{ title: t('store.title') }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  const [beVietnam] = useBeVietnam({ BeVietnamPro_400Regular, BeVietnamPro_600SemiBold, BeVietnamPro_700Bold });
  const [baloo] = useBaloo({ Baloo2_800ExtraBold });
  const ready = beVietnam && baloo;
  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);
  if (!ready) return null;

  return (
    <StripeProvider publishableKey={env.stripePublishableKey} merchantIdentifier={env.merchantId} urlScheme="sitchill">
      <ThemeProvider>
        <I18nProvider>
          <CartProvider>
            <RootStack />
          </CartProvider>
        </I18nProvider>
      </ThemeProvider>
    </StripeProvider>
  );
}
