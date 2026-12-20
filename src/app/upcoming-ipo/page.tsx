import type { Metadata } from 'next';
import { UpcomingContent } from '@/components/UpcomingContent';

export const metadata: Metadata = {
  title: 'Upcoming IPO 2026 – आने वाले IPO की तारीख, प्राइस बैंड और GMP',
  description:
    'आने वाले IPO की लिस्ट: ओपन और क्लोजिंग डेट, प्राइस बैंड, लॉट साइज और GMP। Upcoming Mainboard and SME IPO dates, price band and GMP on NaveShield.',
  alternates: { canonical: '/upcoming-ipo/' },
  openGraph: { title: 'Upcoming IPO Dates & GMP | NaveShield', url: '/upcoming-ipo/' },
};

export default function UpcomingIpoPage() {
  return <UpcomingContent />;
}
