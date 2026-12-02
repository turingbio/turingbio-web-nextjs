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
        {Array.from({ length: 7 }, (_, index) => (
          <circle key={index} cx={30 + (index + 1) * 26 / 7} cy={36 - (index + 1) * 25 / 7}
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
    return () => observer.disconnect();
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
          <ScopeMark pharma />
          <ScopeMark />
        </div>
      </div>
    </section>
  );
}
