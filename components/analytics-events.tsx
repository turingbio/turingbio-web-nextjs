'use client';

import { useEffect } from 'react';

type Gtag = (command: string, name: string, params?: Record<string, string>) => void;

declare global {
  interface Window {
    gtag?: Gtag;
  }
}

// Silent when the domain guard in analytics.tsx left gtag undefined, which is every host but the
// live domain. Calls made before gtag.js finishes loading queue in dataLayer and are not lost.
function send(name: string, params: Record<string, string>) {
  window.gtag?.('event', name, params);
}

// A section is named by its own id, or else by the heading it points at. The credentials strip
// carries neither and stays unmeasured on purpose: it sits right under the hero, so it would only
// repeat what hero already reports.
function sectionName(section: HTMLElement) {
  return section.id || section.getAttribute('aria-labelledby')?.replace(/-title$/, '') || '';
}

export default function AnalyticsEvents({ locale }: { locale: string }) {
  useEffect(() => {
    // Off the live domain the guard never defines gtag, so skip the observer and the listener
    // rather than watch the page and throw the readings away.
    if (typeof window.gtag !== 'function') return;

    const names = new Map<Element, string>();
    for (const section of document.querySelectorAll<HTMLElement>('main section')) {
      const name = sectionName(section);
      if (name) names.set(section, name);
    }

    // Each section reports once per page load: the question is how far a visitor read, not how
    // often they scrolled back up. Trimming the bottom fifth of the viewport keeps a section from
    // counting while it is still a sliver at the edge of the screen, and unlike a ratio threshold
    // it treats the short hero and the tall history list alike.
    const observer = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          send('section_view', { section: names.get(entry.target) ?? '', locale });
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0, rootMargin: '0px 0px -20% 0px' },
    );
    for (const section of names.keys()) observer.observe(section);

    // Delegated so the footer markup stays a server component: GA4 does not count mailto: or tel:
    // clicks as outbound links, so these would go unrecorded otherwise.
    const onClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const link = target.closest<HTMLAnchorElement>('a[href^="mailto:"], a[href^="tel:"]');
      if (!link) return;
      const method = link.getAttribute('href')?.startsWith('mailto:') ? 'email' : 'phone';
      send('contact_click', { method, locale });
    };
    document.addEventListener('click', onClick);

    return () => {
      observer.disconnect();
      document.removeEventListener('click', onClick);
    };
  }, [locale]);

  return null;
}
