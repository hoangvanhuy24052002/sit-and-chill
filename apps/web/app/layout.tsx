import type { Metadata, Viewport } from 'next';
import { Baloo_2, Be_Vietnam_Pro } from 'next/font/google';
import { cookies } from 'next/headers';
import { themes } from '@sitchill/ui';
import { CartBar } from '@/components/CartBar';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { Providers } from '@/components/Providers';
import { getStore } from '@/lib/data';
import { getT } from '@/lib/i18n/server';
import { THEME_COOKIE, themeInitScript } from '@/lib/theme';
import './globals.css';

const beVietnam = Be_Vietnam_Pro({
  subsets: ['latin', 'latin-ext', 'vietnamese'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-be-vietnam-pro',
  display: 'swap',
});
const baloo = Baloo_2({
  subsets: ['latin', 'latin-ext', 'vietnamese'],
  weight: ['600', '700', '800'],
  variable: '--font-baloo-2',
  display: 'swap',
});

export const metadata: Metadata = {
  title: { default: 'SIT&Chill · Vietnamese coffee in Burnaby', template: '%s · SIT&Chill' },
  description: 'Order Vietnamese street-café coffee ahead for pickup in Burnaby, BC.',
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: themes.light.canvas },
    { media: '(prefers-color-scheme: dark)', color: themes.night.canvas },
  ],
  width: 'device-width',
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { locale, t } = await getT();
  const store = await getStore().catch(() => null);
  const saved = (await cookies()).get(THEME_COOKIE)?.value;
  const theme = saved === 'night' || saved === 'light' ? saved : undefined;
  return (
    <html
      lang={locale}
      data-theme={theme}
      className={`${beVietnam.variable} ${baloo.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Applies the saved theme (or the system preference) before first paint. */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen">
        <Providers locale={locale}>
          <Header />
          <main id="main" tabIndex={-1} className="pb-cart-bar mx-auto max-w-6xl px-4 py-6 focus:outline-none">
            {children}
          </main>
          <Footer t={t} store={store} />
          <CartBar />
        </Providers>
      </body>
    </html>
  );
}
