import type { MetadataRoute } from 'next';
import { SITE } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = ['', '/product', '/how-it-works', '/methodology', '/faq', '/download'];
  return routes.map((r) => ({
    url: `${SITE.url}${r}`,
    lastModified: new Date(),
  }));
}
