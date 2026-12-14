import type { Metadata } from 'next';
import { PrivacyContent } from '@/components/PrivacyContent';

export const metadata: Metadata = {
  title: 'Privacy Policy & Disclaimer – गोपनीयता नीति एवं अस्वीकरण',
  description:
    'NaveShield (ipo.naveshield.com) privacy policy, Google AdSense & DoubleClick cookie disclosure, SEBI financial disclaimer and data accuracy terms.',
  alternates: { canonical: '/privacy-policy/' },
  openGraph: { title: 'Privacy Policy & Disclaimer | NaveShield', url: '/privacy-policy/' },
};

export default function PrivacyPolicyPage() {
  return <PrivacyContent />;
}
