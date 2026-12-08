'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import styles from './project-section.module.css';

function ScopeMark({ pharma = false }: { pharma?: boolean }) {
  return (
    <div className={pharma ? styles.pharma : styles.rejuran}>
      <span>{pharma ? 'PHARMARESEARCH · AX' : 'REJURAN · CRM'}</span>
      <svg viewBox="0 0 60 72" aria-hidden="true">
        <circle className={styles.ring} cx="30" cy="36" r="13" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <circle className={styles.anchor} cx="30" cy="36" r="3.5" fill="currentColor" />
        {Array.from({ length: pharma ? 7 : 8 }, (_, index) => (
          <circle key={index} className={index >= 7 ? styles.extraDot : undefined}
            cx={30 + (index + 1) * 26 / 7} cy={36 - (index + 1) * 25 / 7}
            r="1.4" fill="currentColor" />
        ))}
      </svg>
    </div>
  );
}

export default function ProjectSection({ title, body }: { title: string; body: string }) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const observer = new IntersectionObserver(([entry]) => {
      section.dataset.active = String(entry.isIntersecting);
    });
    observer.observe(section);

    // Anchor to the visible image content, including object-fit: cover cropping.
    // These points come from the aligned 1440px composition (1524 × 508 image).
    const inner = section.querySelector<HTMLElement>(`.${styles.inner}`);
    const art = section.querySelector<HTMLElement>(`.${styles.art}`);
    const updateAnchors = () => {
      if (!inner || !art) return;
      const sectionRect = section.getBoundingClientRect();
      const innerRect = inner.getBoundingClientRect();
      const artRect = art.getBoundingClientRect();
      const scale = Math.max(artRect.width / 1524, artRect.height / 508);
      const imageLeft = artRect.left - innerRect.left + (artRect.width - 1524 * scale) / 2;
      const imageTop = artRect.top - sectionRect.top + (artRect.height - 508 * scale) / 2;
      const pharmaX = imageLeft + 1224.7605 * scale - 143;
      const pharmaY = imageTop + 92 * scale - 56;
      const label = section.querySelector<HTMLElement>(`.${styles.pharma} span`);
      const labelLeft = Math.min(pharmaX + 156,
        sectionRect.right - innerRect.left - 24 - (label?.offsetWidth ?? 190));
      section.style.setProperty('--pharma-x', `${pharmaX}px`);
      section.style.setProperty('--pharma-label-left', `${labelLeft - pharmaX + 24}px`);
      section.style.setProperty('--pharma-label-top', `${Math.max(-5, 16 - pharmaY)}px`);
      section.style.setProperty('--pharma-y', `${pharmaY}px`);
      section.style.setProperty('--rejuran-x', `${imageLeft + 902.5938 * scale - 168.68}px`);
      section.style.setProperty('--rejuran-y', `${imageTop + 373 * scale + 59}px`);
    };
    const resizeObserver = new ResizeObserver(updateAnchors);
    resizeObserver.observe(section);
    updateAnchors();
    return () => {
      observer.disconnect();
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <section ref={sectionRef} id="project" className={styles.project} aria-labelledby="project-title">
      <div className={styles.art} aria-hidden="true">
        <Image src="/images/k-beauty-bg.webp" alt="" fill sizes="(max-width: 1023px) 1140px, 100vw" />
      </div>
      <div className={styles.inner}>
        <div className={styles.copy}>
          <Image className={styles.logo} src="/images/PharmaResearch-CI/PharmaResearch-CI-en.png"
            alt="PharmaResearch" width={220} height={23.1} />
          <p className={styles.eyebrow}>FLAGSHIP PROJECT / K-BEAUTY AX</p>
          <h2 id="project-title" tabIndex={-1}>{title}</h2>
          <p className={styles.body}>{body}</p>
        </div>
        <div className={styles.visual} aria-hidden="true">
          <div className={styles.glass} />
          <div className={styles.surface} />
          <div className={styles.marks}>
            <ScopeMark pharma />
            <ScopeMark />
          </div>
        </div>
      </div>
    </section>
  );
}
