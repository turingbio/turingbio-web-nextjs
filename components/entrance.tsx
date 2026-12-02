'use client';

import { useEffect, useRef, type ReactNode } from 'react';

export default function Entrance({ children, className }: { children: ReactNode; className: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || !window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && entry.intersectionRatio >= 0.12) {
        element.dataset.entered = '';
      } else if (!entry.isIntersecting) {
        delete element.dataset.entered;
      }
    }, { threshold: [0, 0.12] });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return <div ref={ref} className={className}>{children}</div>;
}
