import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Site from '@/components/site';
import { siteLabels } from '@/components/site-copy';
import {
  DEFAULT_LOCALE,
  OG_IMAGE_PATH,
  SITE_URL,
  buildStructuredData,
  serializeJsonLd,
} from '@/components/seo';

type LocalePageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: LocalePageProps): Promise<Metadata> {
  const { locale } = await params;
  if (locale !== 'ko' && locale !== 'en') notFound();
  const { siteTitle: title, siteDescription: description } = siteLabels[locale];
  const ko = locale === 'ko';
  const url = `/${locale}/`;
  const images = [
    { url: OG_IMAGE_PATH, width: 1200, height: 630, alt: 'TURINGBIO Inc. – AI Transformation Partner' },
  ];

  return {
    metadataBase: new URL(SITE_URL),
    title: { absolute: title },
    description,
    applicationName: 'TURINGBIO Inc.',
    robots: { index: true, follow: true },
    alternates: {
      canonical: url,
      languages: { ko: '/ko/', en: '/en/', 'x-default': `/${DEFAULT_LOCALE}/` },
    },
    openGraph: {
      type: 'website',
      title,
      description,
      url,
      siteName: 'TURINGBIO Inc.',
      images,
      locale: ko ? 'ko_KR' : 'en_US',
      alternateLocale: ko ? 'en_US' : 'ko_KR',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images,
    },
  };
}

export default async function LocalePage({ params }: LocalePageProps) {
  const { locale } = await params;
  if (locale !== 'ko' && locale !== 'en') notFound();
  const structuredData = buildStructuredData(locale, siteLabels[locale].siteDescription);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }}
      />
      <Site locale={locale} />
    </>
  );
}
