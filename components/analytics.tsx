import Script from 'next/script';
import { SITE_URL } from '@/components/seo';

// Read at build time: `output: 'export'` inlines the value into the static HTML, so the ID has to
// be set in the environment that runs `next build` — the host serving /out never sees it.
const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

// The host decides whether a visit reports, because a static export carries no branch or
// environment marker the page could read at runtime. Until the live domain points here, every
// preview build, localhost run and staging host loads the page without starting a session.
const CANONICAL_HOST = new URL(SITE_URL).hostname;
const TRACKED_HOSTS = [CANONICAL_HOST, CANONICAL_HOST.replace(/^www\./, '')];

/**
 * Google Analytics 4 (gtag.js), gated on the live domain.
 * Renders nothing while NEXT_PUBLIC_GA_ID is unset; loads nothing off the tracked hosts.
 */
export default function Analytics() {
  if (!GA_ID) return null;

  const id = JSON.stringify(GA_ID);
  const init = `if (${JSON.stringify(TRACKED_HOSTS)}.indexOf(location.hostname) !== -1) {
window.dataLayer = window.dataLayer || [];
window.gtag = function () { window.dataLayer.push(arguments); };
gtag('js', new Date());
gtag('config', ${id});
var tag = document.createElement('script');
tag.async = true;
tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(${id});
document.head.appendChild(tag);
}`;

  return (
    <Script id="ga-init" strategy="afterInteractive" dangerouslySetInnerHTML={{ __html: init }} />
  );
}
