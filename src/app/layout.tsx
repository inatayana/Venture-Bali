import '@/styles/globals.css';
import type { Metadata, Viewport } from 'next';
import { cookies } from 'next/headers';
import { barlowCondensed, plusJakartaSans } from '@/styles/fonts';
import { InstallPrompt } from '@/components/InstallPrompt';
import { PwaRegistration } from '@/components/PwaRegistration';
import { ChatWidget } from '@/components/chat/ChatWidget';
import { CookieConsent } from '@/components/CookieConsent';
import { CurrencyProvider } from '@/components/currency/CurrencyProvider';
import { LocaleProvider } from '@/components/locale/LocaleProvider';
import { ThemeProvider, themeInitScript } from '@/components/theme/ThemeProvider';
import { AnalyticsPageView } from '@/components/AnalyticsPageView';
import { AnalyticsLoader } from '@/components/analytics/AnalyticsLoader';
import { SentryClientProvider } from '@/components/SentryClientProvider';
import { BottomNavigation } from '@/components/layout/BottomNavigation';
import { DesktopUtilityBar } from '@/components/layout/DesktopUtilityBar';
import { SearchProvider } from '@/components/search/SearchProvider';
import {
  BRAND_NAME,
  BRAND_SHORT_DESCRIPTION,
  BRAND_TITLE,
} from '@/lib/brand';
import { getBaseUrl } from '@/lib/seo';

export const metadata: Metadata = {
  metadataBase: new URL(getBaseUrl()),
  title: BRAND_TITLE,
  description: BRAND_SHORT_DESCRIPTION,
  applicationName: BRAND_NAME,
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: BRAND_NAME,
  },
  formatDetection: { telephone: false },
  openGraph: {
    title: BRAND_TITLE,
    description: BRAND_SHORT_DESCRIPTION,
    siteName: BRAND_NAME,
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: BRAND_TITLE,
    description: BRAND_SHORT_DESCRIPTION,
  },
  icons: {
    icon: [
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: '/icons/apple-touch-icon.png',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#000000',
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Set the document language on the server from the locale cookie so crawlers
  // and screen readers see the right value before hydration.
  const cookieStore = await cookies();
  const storedLocale = cookieStore.get('baliwild-locale')?.value;
  const lang = storedLocale === 'id' || storedLocale === 'en' ? storedLocale : 'en';

  return (
    <html lang={lang} className={`${barlowCondensed.variable} ${plusJakartaSans.variable}`} suppressHydrationWarning>
      <body className="font-sans md:pb-11">
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <ThemeProvider>
          <CurrencyProvider>
            <LocaleProvider>
              <SearchProvider>
                <SentryClientProvider />
                <AnalyticsLoader />
                {children}
                <AnalyticsPageView />
                <PwaRegistration />
                <InstallPrompt />
                <BottomNavigation />
                <DesktopUtilityBar />
                <CookieConsent />
                <ChatWidget />
              </SearchProvider>
            </LocaleProvider>
          </CurrencyProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
