import type { Metadata, Viewport } from 'next';
import { Baloo_2, Be_Vietnam_Pro } from 'next/font/google';
import { semantic } from '@sitchill/ui';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { Providers } from '@/components/Providers';
import { getStore } from '@/lib/data';
import { getT } from '@/lib/i18n/server';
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

export const viewport: Viewport = { themeColor: semantic.primary, width: 'device-width', initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { locale, t } = await getT();
  const store = await getStore().catch(() => null);
  return (
    <html lang={locale} className={`${beVietnam.variable} ${baloo.variable}`}>
      <body className="min-h-screen">
        <Providers locale={locale}>
          <Header />
          <main id="main" tabIndex={-1} className="mx-auto max-w-6xl px-4 py-6 focus:outline-none">
            {children}
          </main>
          <Footer t={t} store={store} />
        </Providers>
      </body>
    </html>
  );
}
