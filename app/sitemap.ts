import type { MetadataRoute } from 'next';
import { DEFAULT_LOCALE, LOCALES, SITE_URL } from '@/components/seo';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const languages = {
    ...Object.fromEntries(LOCALES.map(locale => [locale, `${SITE_URL}/${locale}/`])),
    'x-default': `${SITE_URL}/${DEFAULT_LOCALE}/`,
  };

  return LOCALES.map(locale => ({
    url: `${SITE_URL}/${locale}/`,
    changeFrequency: 'monthly',
    priority: 1,
    alternates: { languages },
  }));
}
