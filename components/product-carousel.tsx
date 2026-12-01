'use client';

import { Children, cloneElement, useRef, useState, type ReactElement, type ReactNode } from 'react';
import styles from './company-sections.module.css';

type CardProps = { 'data-reveal'?: string };

export default function ProductCarousel({ children, titles, label }: {
  children: ReactNode; titles: string[]; label: string;
}) {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const cards = Children.toArray(children) as ReactElement<CardProps>[];
  const count = cards.length;

  const offset = (container: HTMLDivElement, index: number) => {
    const items = Array.from(container.children) as HTMLElement[];
    return items[index].offsetLeft - Math.min(...items.map(item => item.offsetLeft));
  };

  const select = (index: number) => {
    const container = track.current;
    if (!container || container.scrollWidth <= container.clientWidth + 1) return;
    container.scrollTo({
      left: offset(container, Math.max(0, Math.min(count - 1, index))),
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  };

  const settle = () => {
    const container = track.current;
    if (!container || container.scrollWidth <= container.clientWidth + 1) return;
    const distances = Array.from(container.children, (_, index) => Math.abs(offset(container, index) - container.scrollLeft));
    setActive(distances.indexOf(Math.min(...distances)));
  };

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
        onScroll={settle}
        onScrollEnd={settle}>
        {cards.map(card => cloneElement(card, {
          'data-reveal': undefined,
        }))}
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
