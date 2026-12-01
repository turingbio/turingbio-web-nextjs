'use client';

import { Children, cloneElement, useLayoutEffect, useRef, useState, type ReactElement, type ReactNode } from 'react';
import styles from './company-sections.module.css';

type CardProps = { 'aria-hidden'?: boolean; inert?: boolean; 'data-carousel-clone'?: boolean; 'data-reveal'?: string };

export default function ProductCarousel({ children, titles, label }: {
  children: ReactNode; titles: string[]; label: string;
}) {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const cards = Children.toArray(children) as ReactElement<CardProps>[];
  const count = cards.length;

  const offset = (container: HTMLDivElement, index: number) =>
    (container.children[index] as HTMLElement).offsetLeft - (container.children[0] as HTMLElement).offsetLeft;

  useLayoutEffect(() => {
    const mobile = window.matchMedia('(max-width: 1023.98px)');
    const reset = () => {
      const container = track.current;
      if (container) container.scrollTo({ left: mobile.matches ? offset(container, count) : 0, behavior: 'instant' });
    };
    reset();
    mobile.addEventListener('change', reset);
    return () => mobile.removeEventListener('change', reset);
  }, [count]);

  const select = (index: number) => {
    const container = track.current;
    if (!container) return;
    container.scrollTo({
      left: offset(container, index + count),
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  };

  const nearest = (container: HTMLDivElement) => {
    const distances = Array.from(container.children, (_, index) => Math.abs(offset(container, index) - container.scrollLeft));
    return distances.indexOf(Math.min(...distances));
  };

  const clone = (card: ReactElement<CardProps>, key: string) => cloneElement(card, {
    key, 'aria-hidden': true, inert: true, 'data-carousel-clone': true, 'data-reveal': undefined,
  });

  return (
    <div className={styles.productCarousel} role="region" aria-label={label} data-reveal="">
      <div className={styles.products} ref={track} tabIndex={0}
        onKeyDown={event => {
          if (event.target !== event.currentTarget) return;
          if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
          if (!track.current || track.current.scrollWidth <= track.current.clientWidth + 1) return;
          event.preventDefault();
          select(active + (event.key === 'ArrowRight' ? 1 : -1));
        }}
        onScroll={() => {
          const container = track.current;
          if (!container || container.scrollWidth <= container.clientWidth + 1) return;
          setActive(nearest(container) % count);
        }}
        onScrollEnd={() => {
          const container = track.current;
          if (!container || container.scrollWidth <= container.clientWidth + 1) return;
          const index = nearest(container);
          // Rebase to the identical real card only after the native swipe settles.
          if (index < count || index >= count * 2) {
            container.scrollTo({ left: offset(container, count + index % count), behavior: 'instant' });
          }
        }}>
        {cards.map((card, index) => clone(card, `loop-start-${index}`))}
        {/* Reveal the carousel together so loop rebasing never swaps in a hidden card. */}
        {cards.map(card => cloneElement(card, { 'data-reveal': undefined }))}
        {cards.map((card, index) => clone(card, `loop-end-${index}`))}
      </div>
      <div className={styles.productPagination}>
        {titles.map((title, index) => (
          <button key={title} type="button" aria-label={title}
            aria-current={active === index ? 'true' : undefined}
            onClick={() => select(index)}><span /></button>
        ))}
      </div>
    </div>
  );
}
