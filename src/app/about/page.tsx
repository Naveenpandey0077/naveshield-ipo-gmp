import type { Metadata } from 'next';
import { AboutContent } from '@/components/AboutContent';

export const metadata: Metadata = {
  title: 'About NaveShield – हमारे बारे में',
  description:
    'NaveShield (ipo.naveshield.com) — पारदर्शी, तेज़ और सिर्फ आज का ताज़ा IPO GMP ट्रैकर। About our mission, what we do and our SEBI disclaimer.',
  alternates: { canonical: '/about/' },
  openGraph: { title: 'About NaveShield | IPO GMP Today', url: '/about/' },
};

export default function AboutPage() {
  return <AboutContent />;
}
