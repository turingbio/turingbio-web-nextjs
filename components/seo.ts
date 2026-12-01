import type { Locale } from '@/components/site-copy';

export const SITE_URL = 'https://www.turingbio.com';
export const LOCALES: Locale[] = ['ko', 'en'];
export const DEFAULT_LOCALE: Locale = 'ko';
export const LOGO_PATH = '/images/turingbio-logo.webp';
export const OG_IMAGE_PATH = '/images/og-image.png';

const ORGANIZATION_ID = `${SITE_URL}/#organization`;

const address = {
  ko: {
    streetAddress: '판교로255번길 9-22, 810호 (삼평동, 판교우림W-CITY)',
    addressLocality: '성남시 분당구',
    addressRegion: '경기도',
  },
  en: {
    streetAddress: '#810 Pangyo Woolim W-City, 9-22 Pangyo-ro 255beon-gil',
    addressLocality: 'Bundang-gu, Seongnam-si',
    addressRegion: 'Gyeonggi-do',
  },
} satisfies Record<Locale, object>;

export function buildStructuredData(locale: Locale, description: string) {
  const pageUrl = `${SITE_URL}/${locale}/`;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': ORGANIZATION_ID,
        name: 'TURINGBIO Inc.',
        alternateName: ['TuringBio', '튜링바이오', '㈜튜링바이오'],
        url: SITE_URL,
        logo: `${SITE_URL}${LOGO_PATH}`,
        email: 'info@turingbio.com',
        telephone: '+82-31-607-7560',
        address: {
          '@type': 'PostalAddress',
          ...address[locale],
          postalCode: '13487',
          addressCountry: 'KR',
        },
        parentOrganization: { '@type': 'Organization', name: 'PharmaResearch' },
      },
      {
        '@type': 'WebSite',
        '@id': `${pageUrl}#website`,
        url: pageUrl,
        name: 'TURINGBIO Inc.',
        description,
        inLanguage: locale,
        publisher: { '@id': ORGANIZATION_ID },
      },
    ],
  };
}

/** JSON.stringify does not escape `<`, so a `</script>` in the data could close the tag early. */
export function serializeJsonLd(data: unknown) {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
