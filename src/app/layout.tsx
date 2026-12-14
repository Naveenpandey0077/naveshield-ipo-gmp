import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import './globals.css';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { LanguageProvider } from '@/components/LanguageProvider';
import { WarningStrip } from '@/components/WarningStrip';
import { ADSENSE_CLIENT_ID, ADSENSE_ENABLED } from '@/config/adsense';
import { SITE_DATE, SITE_URL } from '@/data/ipoData';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `IPO GMP Today (${SITE_DATE.en}) – आज का लाइव IPO GMP | NaveShield`,
    template: '%s | NaveShield – IPO GMP Today',
  },
  description:
    'IPO GMP Today: आज का लाइव IPO ग्रे मार्केट प्रीमियम (GMP), अनुमानित लिस्टिंग प्राइस और प्रॉफिट कैलकुलेटर। Live grey market premium of open & upcoming IPOs, updated daily on NaveShield (ipo.naveshield.com).',
  keywords: ['IPO GMP Today', 'IPO GMP', 'आज का IPO GMP', 'Grey Market Premium', 'Live IPO GMP', 'IPO listing gain calculator', 'NaveShield'],
  applicationName: 'NaveShield',
  authors: [{ name: 'NaveShield', url: SITE_URL }],
  alternates: { canonical: '/' },
  icons: { icon: '/favicon.svg' },
  openGraph: {
    type: 'website',
    locale: 'hi_IN',
    alternateLocale: ['en_IN'],
    siteName: 'NaveShield',
    url: SITE_URL,
    title: `IPO GMP Today (${SITE_DATE.en}) – आज का लाइव IPO GMP | NaveShield`,
    description: 'आज का लाइव IPO GMP, अनुमानित लिस्टिंग प्राइस और प्रॉफिट कैलकुलेटर — सिर्फ आज का ताज़ा भाव।',
  },
  twitter: {
    card: 'summary',
    title: `IPO GMP Today (${SITE_DATE.en}) | NaveShield`,
    description: 'Live IPO grey market premium, estimated listing price and profit calculator.',
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0F766E',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="hi">
      <body className="flex min-h-screen flex-col">
        {/*
          ===================== GOOGLE ADSENSE SCRIPT =====================
          Do NOT paste the script tag here by hand. Just set ADSENSE_CLIENT_ID in
          src/config/adsense.ts and this loads automatically, once, after the page is interactive
          (strategy="afterInteractive" keeps First Contentful Paint fast). See ADSENSE_GUIDE.md.
          =================================================================
        */}
        {ADSENSE_ENABLED && (
          <Script
            id="adsbygoogle-init"
            async
            strategy="afterInteractive"
            crossOrigin="anonymous"
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT_ID}`}
          />
        )}
        <LanguageProvider>
          <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2">
            Skip to content
          </a>
          <Header />
          <WarningStrip />
          <div className="flex-1">{children}</div>
          <Footer />
        </LanguageProvider>
      </body>
    </html>
  );
}
