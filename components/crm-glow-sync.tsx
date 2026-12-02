'use client';

import { useEffect, useRef } from 'react';

/** Connector particles repeat every 3.5 s on the SVG (SMIL) clock. */
const CYCLE = 3.5;
/** Seconds the light band takes to cross one card width. */
const CROSS = 0.55;
/** The band is 1.6 card widths wide; keep it off the card outside this range of its centre. */
const FROM = -0.8;
const TO = 1.8;

/*
 * Seconds in the cycle when a particle touches each card, from signal-keyframes.json:
 * inputs (top, middle, bottom) as the particle leaves their right edge,
 * the hub as it arrives on its left edge,
 * outputs (top, middle, bottom) as it arrives on their left edge.
 */
const INPUTS = [1.62, 2.12, 1.62];
const HUB = 2.96;
const OUTPUTS = [4.06, 3.72, 4.2];

/**
 * Where the band's centre is, in card widths from the left edge, at `now`.
 * `edge` is where it is at the touch: 0 (left edge, arrivals) or 1 (right edge, departures).
 */
function bandCentre(now: number, touch: number, edge: 0 | 1) {
  const dt = ((now - touch + CYCLE * 1.5) % CYCLE) - CYCLE / 2;
  const centre = edge + dt / CROSS;
  return centre < FROM || centre > TO ? TO : centre;
}

/** Background position for a 400%-wide band image whose centre is at `centre` card widths. */
const position = (centre: number) => `${(((2 - centre) / 3) * 100).toFixed(2)}%`;

/**
 * Desktop only: sweeps a soft band of light across each CRM card, starting from the edge a
 * connector particle touches. Reads the particles' own clock every frame so it cannot drift.
 */
export default function CrmGlowSync() {
  const marker = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const diagram = marker.current?.parentElement;
    const [left, right] = diagram ? [...diagram.querySelectorAll<SVGSVGElement>('svg[data-signal-field]')] : [];
    if (!diagram || !left || !right) return;
    const [inputs, outputs] = [...diagram.querySelectorAll('ul')].map(list => [...list.children] as HTMLElement[]);
    const hub = diagram.querySelector('dl');
    if (!inputs || !outputs || !hub) return;

    const desktop = matchMedia('(min-width: 1024px) and (prefers-reduced-motion: no-preference)');
    let frame = 0;
    let visible = false;

    const draw = () => {
      const l = left.getCurrentTime();
      const r = right.getCurrentTime();
      inputs.forEach((card, index) => card.style.setProperty('--sweep', position(bandCentre(l, INPUTS[index], 1))));
      hub.style.setProperty('--sweep', position(bandCentre(l, HUB, 0)));
      outputs.forEach((card, index) => card.style.setProperty('--sweep', position(bandCentre(r, OUTPUTS[index], 0))));
      frame = requestAnimationFrame(draw);
    };
    const update = () => {
      cancelAnimationFrame(frame);
      if (visible && desktop.matches) frame = requestAnimationFrame(draw);
    };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); });
    observer.observe(diagram);
    desktop.addEventListener('change', update);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      desktop.removeEventListener('change', update);
    };
  }, []);

  return <span ref={marker} hidden />;
}
