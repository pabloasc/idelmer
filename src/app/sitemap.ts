import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/result';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, changeFrequency: 'daily', priority: 1 },
    { url: `${SITE_URL}/how-to-play`, priority: 0.5 },
    { url: `${SITE_URL}/privacy-policy`, priority: 0.1 },
    { url: `${SITE_URL}/terms-and-conditions`, priority: 0.1 },
  ];
}
