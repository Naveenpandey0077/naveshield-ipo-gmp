import type { Metadata } from 'next';
import { HomeContent } from '@/components/HomeContent';
import { SITE_DATE, SITE_URL, todayIpos, estListingPrice } from '@/data/ipoData';

export const metadata: Metadata = {
  title: { absolute: `IPO GMP Today (${SITE_DATE.en}) – आज का लाइव IPO GMP | NaveShield` },
  description: `IPO GMP Today ${SITE_DATE.en}: ${todayIpos.length ? todayIpos.map((i) => `${i.name.replace(' IPO', '')} GMP ${i.gmp === null ? '—' : `₹${i.gmp}`}`).join(', ') : 'आज कोई IPO ओपन नहीं'}. आज का लाइव ग्रे मार्केट प्रीमियम, अनुमानित लिस्टिंग प्राइस और प्रॉफिट कैलकुलेटर।`,
  alternates: { canonical: '/' },
};

/** Structured data (ItemList of today's IPOs) for richer search results. */
const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: `IPO GMP Today – ${SITE_DATE.en}`,
  url: SITE_URL,
  itemListElement: todayIpos.map((i, idx) => ({
    '@type': 'ListItem',
    position: idx + 1,
    name: i.gmp === null ? `${i.name} – GMP not available yet` : `${i.name} – GMP ₹${i.gmp}, est. listing ₹${estListingPrice(i)}`,
  })),
};

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <HomeContent />
    </>
  );
}
