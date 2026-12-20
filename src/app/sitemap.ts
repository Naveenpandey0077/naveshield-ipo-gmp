import type { MetadataRoute } from 'next';
import { SITE_DATE, SITE_URL } from '@/data/ipoData';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  // Plain ISO date string (W3C format) — updates automatically with SITE_DATE.
  const lastModified = SITE_DATE.iso;
  return [
    { url: `${SITE_URL}/`, lastModified, changeFrequency: 'daily', priority: 1 },
    { url: `${SITE_URL}/upcoming-ipo/`, lastModified, changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE_URL}/past-ipo/`, lastModified, changeFrequency: 'daily', priority: 0.8 },
    { url: `${SITE_URL}/about/`, lastModified, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${SITE_URL}/privacy-policy/`, lastModified, changeFrequency: 'yearly', priority: 0.3 },
  ];
}
