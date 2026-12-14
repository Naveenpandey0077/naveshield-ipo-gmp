import type { Metadata } from 'next';
import { PastContent } from '@/components/PastContent';

export const metadata: Metadata = {
  title: 'Past IPO GMP & Listing Gains – पुराने और लिस्टेड IPO का रिकॉर्ड',
  description:
    'पुराने और लिस्टेड IPO का रिकॉर्ड: इश्यू प्राइस, अंतिम GMP, लिस्टिंग प्राइस और वास्तविक लिस्टिंग रिटर्न। Past IPO GMP vs actual listing gain history on NaveShield.',
  alternates: { canonical: '/past-ipo/' },
  openGraph: { title: 'Past IPO GMP & Listing Gains | NaveShield', url: '/past-ipo/' },
};

export default function PastIpoPage() {
  return <PastContent />;
}
